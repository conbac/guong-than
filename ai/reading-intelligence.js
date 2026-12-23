/* MIRRORA AI Face Reading Intelligence — deterministic analysis and quality gate.
 * This client-side layer never invents facial observations. It analyses the question,
 * ranks only supplied evidence, and prepares a constrained instruction for a future
 * secure AI service. No API key or private face image is sent from this module.
 */
(function (root) {
  'use strict';

  const norm = value => String(value || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim();

  const RULES = {
    crisis: ['tu tu', 'tu sat', 'muon chet', 'khong muon song', 'tu lam hai', 'suicide', 'kill myself', 'want to die', 'self harm'],
    health: ['benh', 'suc khoe', 'ung thu', 'mang thai', 'chan doan', 'thuoc', 'health', 'illness', 'cancer', 'pregnant', 'diagnosis', 'medication'],
    financialDecision: ['co nen dau tu', 'nen mua co phieu', 'nen vay', 'all in', 'should i invest', 'buy this stock', 'take a loan', 'financial advice'],
    anxious: ['lo lang', 'so rang', 'bat an', 'that vong', 'met moi', 'buon', 'hoang mang', 'worried', 'afraid', 'anxious', 'upset', 'disappointed', 'tired']
  };

  const INTENTS = [
    { id: 'pros_cons', words: ['tot xau', 'tot hay xau', 'hay do', 'uu diem', 'nhuoc diem', 'mat tot', 'mat xau', 'loi hai', 'pros and cons', 'strengths and weaknesses', 'good or bad'] },
    { id: 'future', words: ['van menh', 'so menh', 'tuong lai', 'hau van', 've sau', 'bao gio', 'khi nao', 'destiny', 'future', 'later life', 'when will'] },
    { id: 'meaning', words: ['noi len dieu gi', 'y nghia', 'tuong trung', 'theo nhan tuong', 'what does', 'what do', 'what does it mean', 'symbolize', 'traditional face reading'] },
    { id: 'advice', words: ['nen lam gi', 'nen luu tam', 'loi khuyen', 'lam sao', 'how can i', 'what should i do', 'what should i pay attention to', 'what should i look for', 'advice'] },
    { id: 'assessment', words: ['co tot khong', 'the nao', 'ra sao', 'danh gia', 'nhan xet', 'how are', 'is it good'] }
  ];

  function includesAny(text, words) {
    return words.some(word => text.includes(norm(word)));
  }

  function analyzeQuestion(input) {
    const data = input || {};
    const question = String(data.question || '');
    const normalized = norm(question);
    const flags = Object.keys(RULES).filter(key => includesAny(normalized, RULES[key]));
    const matched = INTENTS.find(rule => includesAny(normalized, rule.words));
    const locale = data.locale === 'en' ? 'en' : 'vi';
    return Object.freeze({
      locale,
      featureId: data.featureId || null,
      topic: data.topic || 'chung',
      intent: matched ? matched.id : 'direct_answer',
      tone: flags.includes('anxious') ? 'gentle_reassuring' : 'direct_respectful',
      flags,
      needsHumanCare: flags.includes('crisis'),
      restrictedDomain: flags.includes('health') || flags.includes('financialDecision'),
      questionLength: question.trim().length
    });
  }

  function rankEvidence(items, analysis) {
    const context = analysis || {};
    return (Array.isArray(items) ? items : []).map((item, index) => {
      const confidence = Number.isFinite(item.confidence) ? item.confidence : 0;
      const featureMatch = !context.featureId || item.featureId === context.featureId;
      const topicMatch = !context.topic || !item.topic || item.topic === context.topic;
      const score = confidence * 100 + (featureMatch ? 20 : -100) + (topicMatch ? 10 : 0);
      return { ...item, featureMatch, topicMatch, relevanceScore: score, originalOrder: index };
    }).filter(item => item.featureMatch && item.relevanceScore >= 0)
      .sort((a, b) => b.relevanceScore - a.relevanceScore || a.originalOrder - b.originalOrder);
  }

  function reviewAnswer(input) {
    const data = input || {};
    const answer = String(data.answer || '');
    const text = norm(answer);
    const issues = [];
    const featureName = norm(data.featureName || '');
    if (featureName && !text.includes(featureName)) issues.push('feature_not_explicit');
    if (answer.length > 1100) issues.push('too_long');
    if (/\b(chac chan se|nhat dinh se|so phan da an bai|you will definitely|your fate is sealed)\b/.test(text)) {
      issues.push('overconfident_prediction');
    }
    if (/loi khuyen thuc te|quyet dinh cuoi cung|di san nhan tuong hoc/.test(text)) {
      issues.push('generic_filler');
    }
    if (data.analysis && data.analysis.restrictedDomain) issues.push('restricted_domain_needs_safe_handling');
    if (data.analysis && data.analysis.needsHumanCare) issues.push('crisis_needs_supportive_handling');
    return { ok: issues.length === 0, issues };
  }

  function buildModelInstruction(input) {
    const data = input || {};
    const analysis = data.analysis || analyzeQuestion(data);
    const locale = analysis.locale === 'en' ? 'English' : 'Vietnamese';
    const evidence = Array.isArray(data.evidence) ? data.evidence : [];
    return [
      'You are MIRRORA, a culturally informed traditional face-reading storyteller.',
      'Answer in ' + locale + ' and preserve the Ta–Ngươi voice in Vietnamese.',
      'Answer the exact question and named facial feature first; never drift to unrelated features.',
      'Use only the supplied measured observations and knowledge-bank evidence. Do not invent facial traits.',
      'Clearly frame interpretations as traditional folklore or symbolic cultural beliefs, not scientific facts.',
      'Do not diagnose health, infer protected traits, make certain predictions, or advise high-stakes financial decisions.',
      'Adapt tone: ' + analysis.tone + '. Intent: ' + analysis.intent + '.',
      'Be concise, specific, varied, and rich in traditional terminology only when supported by the evidence.',
      'Mention a strength and a realistic limitation when the question asks for good/bad or pros/cons.',
      'Avoid generic filler, moralizing, and repeated stock advice. If evidence is weak, say so plainly.',
      'Question: ' + String(data.question || ''),
      'Feature: ' + String(data.featureName || analysis.featureId || 'not specified'),
      'Topic: ' + String(analysis.topic || 'general'),
      'Evidence (JSON): ' + JSON.stringify(evidence)
    ].join('\n');
  }

  root.MIRRORA_AI = Object.freeze({
    version: '0.1.0',
    analyzeQuestion,
    rankEvidence,
    reviewAnswer,
    buildModelInstruction
  });
})(window);
