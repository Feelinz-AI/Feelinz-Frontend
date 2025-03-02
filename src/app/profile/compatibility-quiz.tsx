import { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SlArrowLeft, SlArrowRight } from "react-icons/sl";
import CustomButton from "@/components/reuseables/CustomButton";
import BackArrow from "@/components/reuseables/BackArrow";

interface IAnswer {
	[key: string]: { id: number; answer: string };
}

const CompatibilityQuiz = () => {
	const quiz: any = [];
	const totalQuestions = quiz?.length || 0;

	const [answers, setAnswers] = useState<IAnswer>({});
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSubmit = useCallback(async () => {
		setIsSubmitting(true);

		const hasAnsweredAtLeastOne = Object.values(answers).some(
			(selectedAnswer) => {
				return selectedAnswer;
			}
		);

		if (!hasAnsweredAtLeastOne) {
			toast.error("You must answer at least one question before submitting.");
			setIsSubmitting(false);
			return;
		}

		try {
		} catch (error) {}
	}, []);

	const currentQuestion = useMemo(() => {
		if (!quiz.questions || currentQuestionIndex >= quiz.questions.length) {
			return null;
		}
		const question = quiz?.questions[currentQuestionIndex];
		// Parse options if they're a string
		if (question && typeof question.options === "string") {
			try {
				question.options = JSON.parse(question.options);
			} catch (e) {
				question.options = [];
				console.error("Failed to parse options:", e);
			}
		}
		return question;
	}, [currentQuestionIndex, quiz?.questions]);

	const handleAnswerChange = useCallback(
		(questionId: string, optionIndex: number, optionValue: string) => {
			setAnswers((prevAnswers) => {
				const existingAnswers: any = prevAnswers[questionId]?.answer || [];
				const isSelected = existingAnswers.includes(optionValue);

				const updatedAnswers = isSelected
					? existingAnswers.filter((answer: string) => answer !== optionValue)
					: [...existingAnswers, optionValue];

				return {
					...prevAnswers,
					[questionId]: { id: optionIndex, answer: updatedAnswers },
				};
			});
		},
		[]
	);

	const handlePreviousQuestion = () => {
		if (currentQuestionIndex > 0) {
			setCurrentQuestionIndex((prevIndex) => prevIndex - 1);
		}
	};

	const handleNextQuestion = () => {
		if (currentQuestionIndex < totalQuestions - 1) {
			setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
		}
	};

	return (
		<>
			<section className="flex-column gap-12 md:gap-16 page-container">
				<div className="grid grid-cols-[max-content,_1fr] gap-5 items-center">
					<BackArrow />

					<h2 className="text-center">Compatibility Quiz</h2>
				</div>

				{/* Question */}
				<div className="grid place-items-center">
					<div className="flex-column px-3 pt-6 pb-8 gap-3.5 rounded-lg shadow-sm sm:w-[380px] min-h-[320px]">
						<h3 className="text-base ">Question {currentQuestionIndex + 1}.</h3>

						<p className="pr-2">
							{/* {currentQuestion?.question_text} */}
							You can not be in a relationship with someone below your socio -
							economic class
						</p>

						{/* Options */}
						<div className="mt-6 px-1 flex-column gap-5">
							{/* {currentQuestion?.options.map((option: any, index: number) => { */}
							{["Strongly Disagree", "Disagree", "Neutral"]?.map(
								(option: any, index: number) => {
									return (
										<div
											key={index}
											className="row-flex-start gap-2 py-3 px-3 rounded-md bg-[#FBFBFB]"
										>
											<input
												type="radio"
												name={`question-${currentQuestion?.id}`}
												checked={answers[currentQuestion?.id]?.id === index}
												onChange={() =>
													handleAnswerChange(currentQuestion?.id, index, option)
												}
												className="aspect-square size-5 rounded-full border border-input-200 ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
											/>

											<p className="font-light text-input-200 mt-px">
												{option}
											</p>
										</div>
									);
								}
							)}
						</div>
					</div>

					{/* NAVIGATION */}
					<div className="flex-column gap-14 mt-12 md:mt-16 items-center">
						<div className="row-flex-btwn gap-16">
							<button
								onClick={handlePreviousQuestion}
								disabled={currentQuestionIndex === 0}
								className="bg-background cursor-pointer rounded-full size-[60px] shadow-blur row-flex"
							>
								<SlArrowLeft className="size-8" />
							</button>
							<button
								disabled={currentQuestionIndex === totalQuestions - 1}
								onClick={handleNextQuestion}
								className={cn(
									"bg-background cursor-pointer rounded-full size-[60px] shadow-blur row-flex",
									currentQuestionIndex === totalQuestions - 1 && "!hidden"
								)}
							>
								<SlArrowRight className="size-8" />
							</button>
						</div>

						<CustomButton
							title={isSubmitting ? "Submitting..." : "Submit Answer"}
							onClick={handleSubmit}
							className=""
						/>
					</div>
				</div>
			</section>
		</>
	);
};

export default CompatibilityQuiz;
