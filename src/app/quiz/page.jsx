"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "../../../lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CreateQuizPage = () => {
  const router = useRouter();
  const supabase = supabaseClient();
  const [quiz, setQuiz] = useState();
  const [questions, setQuestions] = useState([
    {
      question: "",
      point: 0,
      answers: ["", "", "", ""],
      correctIndex: 0,
    },
  ]);

  const handleGo = ()=>{
    router.push(`/getQuiz/`)

  }
  const handleQuizName = (event) => setQuiz(event.target.value);

  const handleQuestion = (value, field, questionIndex) => {
    //field ni input-ees irj bui utgyg nerlj avj bga//
    const updateQuestion = questions.map((question, index) => {
      if (questionIndex === index) {
        return { ...question, [field]: value };
      } else {
        return question;
      }
    });
    setQuestions(updateQuestion);
  };

  const handleAnswer = (questionIndex, answerIndex, value) => {
    const updateQuestions = questions.map((question, qindex) => {
      if (questionIndex === qindex) {
        return {
          ...question,
          answers: question.answers.map((answer, aindex) => {
            if (answerIndex === aindex) {
              return value;
            } else {
              return answer;
            }
          }),
        };
      } else {
        return question;
      }
    });
    setQuestions(updateQuestions);
  };

  const addquestion = () => {
    setQuestions([
      ...questions,
      {
        question: "",
        point: 0,
        answers: ["", "", "", ""],
        correctIndex: 0,
      },
    ]);
  };

  const createQuiz = async () => {
    const response = await supabase
      .from("quizTitle")
      .insert({
        quizName: quiz,
      })
      .select("*");
    // .single();

    const quizId = response.data[0].id;
    console.log(quizId, "gg");
    for (let i = 0; i < questions.length; i++) {
      const response = await supabase
        .from("quizQuestion")
        .insert({
          question: questions[i].question,
          quizId: quizId,
          point: questions[i].point,
        })
        .select("*");

      const questionId = response.data[0].id;

      for (let j = 0; j < questions[i].answers.length; j++) {
        await supabase.from("questionAnswers").insert({
          questionId: questionId,
          answer: questions[i].answers[j],
          isCorrect: questions[i].correctIndex === j,
        });
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Create a new quiz</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="quiz name..."
              onChange={(e) => handleQuizName(e)}
              value={quiz}
            />
            <Button onClick={handleGo}>Go</Button>
            <Button onClick={createQuiz}>Create quiz</Button>
          </div>
        </CardContent>
      </Card>

      {questions.map((question, questionIndex) => {
        return (
          <Card key={questionIndex}>
            <CardHeader>
              <CardTitle className="text-base">
                Question {questionIndex + 1}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  className="flex-1"
                  placeholder="question..."
                  value={question.question}
                  onChange={(e) =>
                    handleQuestion(e.target.value, "question", questionIndex)
                  }
                />
                <Input
                  className="sm:w-32"
                  placeholder="point..."
                  type="number"
                  min={0}
                  onChange={(e) =>
                    handleQuestion(
                      Number(e.target.value),
                      "point",
                      questionIndex
                    )
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {question.answers.map((answer, answerIndex) => {
                  return (
                    <div
                      key={answerIndex}
                      className="flex items-center gap-3 rounded-md border p-2"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 accent-primary"
                        onChange={(e) =>
                          handleQuestion(
                            answerIndex,
                            "correctIndex",
                            questionIndex
                          )
                        }
                      />
                      <Input
                        className="border-0 shadow-none focus-visible:ring-0"
                        placeholder="answer..."
                        onChange={(e) =>
                          handleAnswer(
                            questionIndex,
                            answerIndex,
                            e.target.value
                          )
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Button variant="outline" className="w-full" onClick={addquestion}>
        + Add question
      </Button>
    </div>
  );
};
export default CreateQuizPage;