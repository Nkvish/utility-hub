import type { Metadata } from "next";
import { GamesHubClient } from "@/components/games/GamesHubClient";

export const metadata: Metadata = {
  title: "HTML5 Games Arcade — UtilityHub",
  description:
    "Play 21 free instant HTML5 browser games: Turbo Kart Arena, Neon Beat Drop, Alchemy Craft Lab, Candy Lane Dash, Stunt Moto X, 2048, Block Drop, Color Sort, Minesweeper, Sudoku, Runner, Flappy, Snake, Word Guess & Trivia.",
};

export default function GamesPage() {
  return <GamesHubClient />;
}
