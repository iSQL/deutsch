import type { MCQQuestion } from '../../types';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

interface Props {
  question: MCQQuestion;
  locked: boolean;
  selected: string | null;
  onAnswer: (answer: string) => void;
}

export function MCQ({ question, locked, selected, onAnswer }: Props) {
  return (
    <div className="mcq-options">
      {question.options.map((opt, i) => {
        let cls = 'mcq-option';
        if (locked) {
          if (opt === question.answer) cls += ' correct';
          else if (opt === selected) cls += ' wrong';
        } else if (selected === opt) {
          cls += ' selected';
        }
        return (
          <button
            key={i}
            className={cls}
            disabled={locked}
            onClick={() => onAnswer(opt)}
          >
            <span className="letter">{LETTERS[i]}</span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}
