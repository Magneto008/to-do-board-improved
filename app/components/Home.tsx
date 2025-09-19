"use client";

import DigitalRain from "../components/DigitalRain";

export default function Home() {
  return (
    <div className="relative z-0 min-h-screen overflow-hidden bg-black">
      <DigitalRain />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-white">
        <h1 className="text-6xl sm:text-7xl font-extrabold mb-6 text-center text-blue-700 drop-shadow-lg">
          Welcome to Your Task Board
        </h1>

        <p className="text-gray-300 mb-8 text-center max-w-xl text-lg sm:text-xl drop-shadow-md">
          Manage your tasks efficiently with our{" "}
          <span className="text-blue-400 font-semibold">digital board</span> and
          stay organized.
        </p>

        <div className="flex gap-6">
          <a
            href="/auth"
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-lg font-semibold text-white shadow-lg hover:shadow-2xl transition-all duration-300"
          >
            Get Started
          </a>
        </div>
      </div>
    </div>
  );
}
