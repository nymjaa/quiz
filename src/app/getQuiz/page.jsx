"use client";

import { useState, useEffect } from "react";
import { supabaseClient } from "../../../lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Quiz = () => {
  const supabase = supabaseClient();
  const router = useRouter();

  const [quizs, setQuizs] = useState([]);

  useEffect(() => {
    const getQuiz = async () => {
      const {data, error} = await supabase.from("quizTitle").select("*");
      setQuizs(data);
    };

    getQuiz();
  }, []);

  const handlePlay = (quizId) => {
    router.push(`/getQuiz/${quizId}`);
  };
  console.log(quizs);
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
        <p className="text-muted-foreground">Pick a quiz and start playing.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quizs.map((item, itemIndex) => {
          return (
            <Card key={itemIndex} className="flex flex-col justify-between transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle className="line-clamp-2">{item.quizName}</CardTitle>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={() => handlePlay(item.id)}>
                  Play
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
export default Quiz;