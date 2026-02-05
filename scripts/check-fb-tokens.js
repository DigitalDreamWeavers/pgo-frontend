#!/usr/bin/env node
/**
 * Facebook Token Diagnostic Tool
 * This script checks all PAGE access tokens and shows which page ID each token belongs to
 * Run with: node scripts/check-fb-tokens.js
 */

require('dotenv').config({ path: '.env' });

const tokens = [
    { name: 'FB_USER1_PAGE1_ACCESS_TOKEN', token: process.env.FB_USER1_PAGE1_ACCESS_TOKEN, description: 'GOOD PROBLEM PAGE' },
    { name: 'FB_USER1_PAGE2_ACCESS_TOKEN', token: process.env.FB_USER1_PAGE2_ACCESS_TOKEN, description: 'BAD PROBLEM PAGE' },
    { name: 'FB_USER2_PAGE1_ACCESS_TOKEN', token: process.env.FB_USER2_PAGE1_ACCESS_TOKEN, description: 'SEP-DEV PAGE' },
];

async function checkToken(tokenInfo) {
    if (!tokenInfo.token) {
        console.log(`\n❌ ${tokenInfo.name} (${tokenInfo.description})`);
        console.log('   Token not configured in .env file');
        return;
    }

    try {
        const meUrl = `https://graph.facebook.com/v18.0/me?access_token=${tokenInfo.token}`;
        const response = await fetch(meUrl);
        const data = await response.json();

        if (data.error) {
            console.log(`\n❌ ${tokenInfo.name} (${tokenInfo.description})`);
            console.log(`   Error: ${data.error.message}`);
            console.log(`   Error Code: ${data.error.code}`);
            return;
        }

        console.log(`\n✅ ${tokenInfo.name} (${tokenInfo.description})`);
        console.log(`   Page ID: ${data.id}`);
        console.log(`   Page Name: ${data.name}`);
        if (data.username) console.log(`   Username: @${data.username}`);
        if (data.category) console.log(`   Category: ${data.category}`);

        // Check token validity and permissions
        const debugUrl = `https://graph.facebook.com/v18.0/debug_token?input_token=${tokenInfo.token}&access_token=${tokenInfo.token}`;
        const debugResponse = await fetch(debugUrl);
        const debugData = await debugResponse.json();

        if (debugData.data) {
            console.log(`   Token Type: ${debugData.data.type}`);
            console.log(`   Valid: ${debugData.data.is_valid}`);
            if (debugData.data.scopes) {
                const hasMessaging = debugData.data.scopes.includes('pages_messaging');
                console.log(`   Has pages_messaging: ${hasMessaging ? '✓' : '✗'}`);
            }
            if (debugData.data.expires_at) {
                const expiryDate = new Date(debugData.data.expires_at * 1000);
                console.log(`   Expires: ${expiryDate.toLocaleString()}`);
            }
        }
    } catch (error) {
        console.log(`\n❌ ${tokenInfo.name} (${tokenInfo.description})`);
        console.log(`   Error: ${error.message}`);
    }
}

async function main() {
    console.log('='.repeat(70));
    console.log('Facebook Page Access Token Diagnostic Tool');
    console.log('='.repeat(70));

    for (const tokenInfo of tokens) {
        await checkToken(tokenInfo);
    }

    console.log('\n' + '='.repeat(70));
    console.log('Diagnostic complete!');
    console.log('='.repeat(70));
    console.log('\nTo send messages, you need:');
    console.log('  - Token type: PAGE (not USER)');
    console.log('  - Permission: pages_messaging');
    console.log('  - Token should not be expired');
    console.log('\nIf you see errors, regenerate tokens at:');
    console.log('  https://developers.facebook.com/tools/explorer');
    console.log('');
}

main().catch(console.error);
