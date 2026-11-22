"use client";
import { supabaseClient } from "../../../../lib/supabase/client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Page = () => {
  const supabase = supabaseClient();
  const params = useParams();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [point, setPoint] = useState([]);
  const [ans, setAns] = useState([]);

  const handleAnswer = (itemId, answerId) => {
    setAnswers({ ...answers, [itemId]: answerId });
  };

  const answer = async () => {
    let totalPoint = 0;
    let myScore = 0;

    for (let i = 0; i < questions.length; i++) {
      totalPoint = totalPoint + questions[i].point;
      const correctAnswer = questions[i].questionAnswers.find((answer) => {
        return answer.isCorrect;
        //for davtalt guilgen questiong yr ni bol maplaad tendeesee questionAnswerluu oron buh hariultuudaas zovyg ni olj avch bn
      });

      if (answers[correctAnswer.questionId] === correctAnswer.id) {
        myScore = myScore + questions[i].point;
      }
    }
    const { data, error } = await supabase
      .from("quizAttems")
      .insert({
        score: myScore,
        totalScore: totalPoint,
        quizId: params.quizId,
      })
      .select("*");
    console.log(data);
    const attemId = data[0].id; //[0] doh gj avahqbol array-aas shuud id-g avah bolomjq

    for (let i = 0; i < questions.length; i++) {
      const correctAnswer = questions[i].questionAnswers.find((answer) => {
        return answer.isCorrect;
      });

      const { data } = await supabase
        .from("quizAttems_Answers")
        .insert({
          answerId: answers[questions[i].id],
          attemsId: attemId,
          isCorrect: correctAnswer.id === answers[questions[i]],
          questionsId: questions[i].id,
        })
        .select();
    }
    setResult({ myScore, totalPoint });
  };

  const getBorderStyle = ({ isCorrect, isSelected }) => {
    if (result && isCorrect) return "border-green-500";
    if (result && isSelected) return "border-red-500";
    if (isSelected) return "border-blue-200";
  };

  useEffect(() => {
    const getQuestions = async () => {
      const { data, error } = await supabase
        .from("quizQuestion")
        .select("*, questionAnswers(*)") //oor tablees holbogdson bga 2yg duudhd ashiglna
        .eq("quizId", params.quizId);
      if (error) {
        console.log(error);
        return;
      } else {
        setQuestions(data);
      }

      
    };

    getQuestions();
  }, []);

  const pointboard = async () => {
    // const response = await supabase
    //   .from("quizAttems")
    //   .select("*, quizAttems_Answers(*), quizTitle(*, quizQuestion(*))")
    //   .eq("quizId", params.quizId );


    // setPoint(response.data);

     const response = await supabase
      .from("quizTitle")
      .select("*, quizQuestion(*), quizAttems(*, quizAttems_Answers(*))")
      .eq("id", params.quizId );

      
    setPoint(response.data);
    console.log(response.data)
  }
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      {questions.map((item, itemIndex) => {
        return (
          <Card key={item.id}>
            {/* item.id gdg ni supabase deehr id ni */}
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <CardTitle className="text-lg leading-snug">
                  {item.question}
                </CardTitle>
                <Badge variant="secondary" className="shrink-0">
                  {item.point} pts
                </Badge>
              </div>
              <CardDescription>{item.created_at}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {item.questionAnswers.map((answer, answerIndex) => {
                return (
                  <div key={answer.id}>
                    <div
                      onClick={() => handleAnswer(item.id, answer.id)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border-2 border-border p-3 text-sm transition-colors hover:bg-muted",
                        getBorderStyle({
                          isSubmitted: result,
                          isCorrect: answer.isCorrect,
                          isSelected: answers[item.id] === answer.id,
                        }),
                      )}
                    >
                      {answer.answer}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
        <div></div>;
      })}

      <Button className="w-full" onClick={answer}>
        answer
      </Button>

      {result && (
        <Card>
          <CardContent className="flex items-center justify-between pt-6">
          
          </CardContent>
        </Card>
      )}
      <Button onClick={pointboard }> ur dun</Button>
      {pointboard &&(
        <Card>
        <div>
          {point.map((po, poIndex)=>{
            return(
              <div key={poIndex}>
                <div >{po.quizQuestion.map((question, quesIndex)=>{
                  return(
                    <div key={quesIndex}>
                      <div> {question.question} </div>
                       {/* <div> {question.quizAttems.map((att, attIndex)=>{
                        return(
                          <div>
                            <div>{att.}</div>
                          </div>
                        )
                       })} </div> */}
                    </div>
                  )
                })}</div>
                <div></div>

              </div>
            )
          })}



        </div>


      </Card>
      )}

      
    

     
    </div>
  );
};
export default Page;
