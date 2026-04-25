import type { AnswerPayload, MatchAnswer, Question } from '../types';

export function checkAnswer(q: Question, ans: AnswerPayload): boolean {
  switch (q.type) {
    case 'mcq':
      return ans === q.answer;
    case 'fill': {
      const accept = q.accept ?? [q.answer];
      const value = String(ans).toLowerCase().trim();
      return accept.some((a) => a.toLowerCase().trim() === value);
    }
    case 'match': {
      if (!ans || typeof ans !== 'object' || Array.isArray(ans)) return false;
      const pairs = ans as MatchAnswer;
      const entries = Object.entries(pairs);
      if (entries.length !== q.pairs.length) return false;
      return entries.every(
        ([leftIdx, rightText]) => q.pairs[Number(leftIdx)]?.right === rightText,
      );
    }
    case 'build': {
      if (!Array.isArray(ans)) return false;
      if (ans.length !== q.answer.length) return false;
      return ans.every((w, i) => w === q.answer[i]);
    }
  }
}
