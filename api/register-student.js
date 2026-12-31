const crypto = require('crypto');

function sendJson(res, status, body) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
}

function hashClaimCode(code) {
    return crypto.createHash('sha256')
        .update(code + '::ELITE_SCHOOLS_SECRET')
        .digest('hex');
}

module.exports = async function registerStudent(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed.' });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
        return sendJson(res, 503, { error: 'Student signup is not configured. Please contact administration.' });
    }

    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const className = typeof body.className === 'string' ? body.className.trim() : '';
    const claimCode = typeof body.claimCode === 'string' ? body.claimCode.trim().toUpperCase() : '';
    if (!name || name.length > 200 || !/^Form [1-4]$/.test(className) || !/^[A-F0-9]{16}$/.test(claimCode)) {
        return sendJson(res, 400, { error: 'Enter the student name, class, and valid signup code.' });
    }

    try {
        const headers = {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            Accept: 'application/json'
        };
        const lookupUrl = new URL(`${supabaseUrl}/rest/v1/students`);
        lookupUrl.searchParams.set('select', 'id,name,reg_number,class_name,profile_info');
        lookupUrl.searchParams.set('name', `eq.${name}`);
        lookupUrl.searchParams.set('class_name', `eq.${className}`);
        lookupUrl.searchParams.set('limit', '100');

        const lookupResponse = await fetch(lookupUrl, { headers });
        if (!lookupResponse.ok) throw new Error(`Student lookup failed (${lookupResponse.status}).`);
        const matches = await lookupResponse.json();
        if (!Array.isArray(matches) || !matches.length) {
            return sendJson(res, 400, { error: 'Student details or signup code are invalid. Contact administration if you need help.' });
        }

        const claimHash = hashClaimCode(claimCode);
        const suppliedHash = Buffer.from(claimHash, 'hex');
        const validMatches = matches.filter(student => {
            const profileInfo = student.profile_info && typeof student.profile_info === 'object'
                ? student.profile_info
                : {};
            const storedHash = typeof profileInfo.portal_claim_hash === 'string'
                ? Buffer.from(profileInfo.portal_claim_hash, 'hex')
                : Buffer.alloc(0);
            return storedHash.length === suppliedHash.length &&
                crypto.timingSafeEqual(storedHash, suppliedHash);
        });
        if (validMatches.length !== 1) {
            return sendJson(res, 400, { error: 'Student details or signup code are invalid. Contact administration if you need help.' });
        }

        const student = validMatches[0];
        const profileInfo = student.profile_info && typeof student.profile_info === 'object'
            ? student.profile_info
            : {};
        const temporaryPassword = `TEMP-${crypto.randomInt(10000000, 100000000)}`;
        const updatedProfileInfo = { ...profileInfo, portal_claim_hash: null };
        const updateUrl = new URL(`${supabaseUrl}/rest/v1/students`);
        updateUrl.searchParams.set('id', `eq.${student.id}`);
        updateUrl.searchParams.set('profile_info->>portal_claim_hash', `eq.${claimHash}`);
        const updateResponse = await fetch(updateUrl, {
            method: 'PATCH',
            headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
            body: JSON.stringify({
                profile_info: updatedProfileInfo,
                temp_password: temporaryPassword,
                password_hash: null,
                must_change_password: true
            })
        });
        if (!updateResponse.ok) throw new Error(`Student account update failed (${updateResponse.status}).`);
        const updated = await updateResponse.json();
        if (!Array.isArray(updated) || updated.length !== 1) {
            return sendJson(res, 409, { error: 'This signup code has already been used. Ask administration for a new code.' });
        }

        return sendJson(res, 200, {
            regNumber: student.reg_number,
            className: student.class_name,
            temporaryPassword
        });
    } catch (error) {
        console.error('Student portal registration failed:', error);
        return sendJson(res, 502, { error: 'Could not activate the student account. Please try again or contact administration.' });
    }
};
