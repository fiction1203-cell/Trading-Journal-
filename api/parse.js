export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { chartImage, balanceImage, mtsHint } = req.body;

  const prompt = `당신은 한국 증권사 MTS 화면 분석 전문가입니다. ${mtsHint}
두 이미지에서 다음 정보를 JSON으로만 추출하세요. 설명 없이 JSON만 반환하세요.
{"ticker":"영문티커","name":"한글종목명","entryPrice":숫자,"quantity":숫자,"totalAmount":숫자,"currentPrice":숫자,"unrealizedPnl":숫자,"unrealizedPnlPct":숫자,"date":"YYYY-MM-DD"}
찾을 수 없는 값은 null.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: chartImage } },
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: balanceImage } },
            { type: 'text', text: prompt },
          ],
        }],
      }),
    });

    const data = await response.json();
    const text = data.content[0].text.replace(/```json|```/g, '').trim();
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
