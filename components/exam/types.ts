export interface QuestionOptionObject {
    text?: string;
    image?: string | null;
}

export type QuestionOption = string | QuestionOptionObject;

export type ExamAnswerMode = "multiple-choice" | "multi-select" | "grid-in" | "math-expression";

export interface ExamQuestion {
    id: number;
    question_text: string | null;
    question_image: string | null;
    options: QuestionOption[];
    explanation: string | null;
    difficulty: string;
    category: "READING_WRITING" | "MATH";
    module: string;
    order_index: number;
    answer_mode?: ExamAnswerMode;
}
