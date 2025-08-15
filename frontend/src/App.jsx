import { useState } from "react";
import PartMasterPage from "./pages/PartMasterPage";
import pipe_cutting from "./assets/pipe_cutting.jpg";

function App() {
  return (
    <>
      {/* <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100"> */}
      <img
        src={pipe_cutting}
        alt="Background"
        className="fixed h-screen w-screen object-cover -z-10 opacity-90"
      />
      <div className="relative w-full min-h-screen bg-dark-900/85 md:px-4 lg:px-6 pt-28 md:pt-28">
        <header className="fixed top-0 left-0 w-full z-50 bg-gradient-to-r from-dark-800/95 to-dark-900/95 backdrop-blur-md border-b border-dark-700/30 px-4 md:px-12 py-8 shadow-soft">
          <div className="container mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {/* <div className="bg-gradient-to-br from-primary-500 to-secondary-500 w-10 h-10 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">A</span>
                </div> */}
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-white font-display">
                    Astute<span className="text-primary-400">.</span>
                  </h1>
                  <p className="text-primary-200 text-xs tracking-wide">
                    no more confusion, just enjoy
                  </p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-4 ">
                <div className="bg-dark-700/50 backdrop-blur-md px-4 py-2 rounded-lg shadow-md border border-dark-600/30">
                  <time className="text-sm text-white/80">
                    {new Date().toLocaleDateString("en-US", {
                      // weekday: "short",
                      day: "numeric",
                      year: "numeric",
                      month: "short",
                    })}
                  </time>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto p-4 md:p-6 relative">
          <div className="absolute inset-0 bg-grid-slate-100  [mask-image:linear-gradient(0deg,transparent,black)]   pointer-events-none" />
          <div className="relative">
            <PartMasterPage />
          </div>
        </main>

        <footer className="bg-dark-800/90 backdrop-blur-md border-t border-dark-700/30 p-6 mt-28 shadow-lg">
          <div className="container mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                {/* <div className="bg-gradient-to-br from-primary-600 to-primary-800 w-8 h-8 rounded-lg flex items-center justify-center opacity-80">
                  <span className="text-white font-bold text-sm">A</span>
                </div> */}
                <p className="text-gray-300 text-sm">
                  &copy; {new Date().getFullYear()} Astute Part Master ERP
                  System
                </p>
              </div>
              <div className="flex items-center space-x-4 text-gray-400">
                <span className="text-sm bg-dark-700/50 px-3 py-1 rounded-full text-primary-300 text-xs">
                  Version 1.0.0
                </span>
                <span className="h-4 w-px bg-gray-300"></span>
                <span className="text-sm text-gray-200">by Jayesh</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

export default App;
