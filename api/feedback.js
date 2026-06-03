export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { ticker, tier, rulesetName, entryPrice, sellPrice, pct, targetPrice, stopPrice, rr, entryReason, sellReason } = req.body;

  const prompt = `트레이딩 코치로서 분석해주세요.
종목:${ticker} Tier:${tier} 룰북:${rulesetName||'스윙'}
매입가:$${entryPrice} 매도가:$${sellPrice} 수익률:${pct}% 목표가:$${targetPrice} 손절가:$${stopPrice} RR:${rr}
진입이유:${entryReason} 매도이유:${sellReason}
JSON만 반환:{"profit":"잘한점 한줄","loss":"아쉬운점 한줄","improve":"개선점 한줄","ruleCheck":"룰북 준수/위반 한줄"}`;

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
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    const text = data.content[0].text.replace(/```json|```/g, '').trim();
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
