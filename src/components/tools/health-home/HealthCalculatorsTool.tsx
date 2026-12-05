"use client";

import React, { useState } from "react";
import { HeartPulse } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

export default function HealthCalculatorsTool() {
  const { executeWithAuth } = useTrackTool();
  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState(28);
  const [weightKg, setWeightKg] = useState(70);
  const [heightCm, setHeightCm] = useState(172);
  const [activity, setActivity] = useState(1.55);
  const [exerciseMins, setExerciseMins] = useState(30);
  const [result, setResult] = useState<{
    bmi: number;
    bmiCategory: string;
    bmr: number;
    tdee: number;
    waterLiters: number;
  } | null>(null);

  const handleCalculate = async () => {
    await executeWithAuth(
      "health-calculators",
      "health-home",
      () => {
        const hM = heightCm / 100;
        const bmi = weightKg / (hM * hM);
        let bmiCategory = "Normal weight";
        if (bmi < 18.5) bmiCategory = "Underweight";
        else if (bmi >= 25 && bmi < 30) bmiCategory = "Overweight";
        else if (bmi >= 30) bmiCategory = "Obese";

        const bmr =
          10 * weightKg +
          6.25 * heightCm -
          5 * age +
          (gender === "male" ? 5 : -161);
        const tdee = bmr * activity;
        const waterLiters = weightKg * 0.033 + (exerciseMins / 30) * 0.35;

        setResult({ bmi, bmiCategory, bmr, tdee, waterLiters });
      },
      { gender, age, activity }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">Biological Sex</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as "male" | "female")}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Age (Years)</label>
          <input
            type="number"
            min={5}
            max={120}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Weight (kg)</label>
          <input
            type="number"
            min={10}
            max={300}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Height (cm)</label>
          <input
            type="number"
            min={50}
            max={250}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Activity Level</label>
          <select
            value={activity}
            onChange={(e) => setActivity(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value={1.2}>Sedentary (Desk job)</option>
            <option value={1.375}>Lightly Active (1–3 days/wk)</option>
            <option value={1.55}>Moderately Active (3–5 days/wk)</option>
            <option value={1.725}>Very Active (6–7 days/wk)</option>
            <option value={1.9}>Athlete / Physical job</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            Daily Exercise (mins)
          </label>
          <input
            type="number"
            min={0}
            max={300}
            value={exerciseMins}
            onChange={(e) => setExerciseMins(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleCalculate}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <HeartPulse className="h-4 w-4" />
        <span>Calculate Health Metrics</span>
      </button>

      {result && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">BMI</p>
            <p className="mt-1 text-2xl font-bold">{result.bmi.toFixed(1)}</p>
            <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
              {result.bmiCategory}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs text-slate-500">Basal Metabolic Rate (BMR)</p>
            <p className="mt-1 text-2xl font-bold">
              {Math.round(result.bmr)} kcal
            </p>
            <p className="text-xs text-slate-500">Resting burn / day</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Maintenance Calories
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {Math.round(result.tdee)} kcal
            </p>
            <p className="text-xs text-emerald-700/80 dark:text-emerald-400">
              Loss: {Math.round(result.tdee - 450)} • Gain:{" "}
              {Math.round(result.tdee + 350)}
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-800 dark:bg-sky-950/30">
            <p className="text-xs text-sky-700 dark:text-sky-300">
              Daily Water Intake
            </p>
            <p className="mt-1 text-2xl font-bold text-sky-700 dark:text-sky-300">
              {result.waterLiters.toFixed(2)} L
            </p>
            <p className="text-xs text-sky-700/80 dark:text-sky-400">
              ~{Math.round((result.waterLiters * 1000) / 250)} glasses (250 ml)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
