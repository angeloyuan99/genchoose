
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, UserProfile, ImagePair, PersonalityAnalysis } from './types';
import { INITIAL_SCORES, MAX_ROUNDS, TRAIT_LABELS } from './constants';
import { Layout } from './components/Layout';
import { ImageCard } from './components/ImageCard';
import { StatsChart } from './components/StatsChart';
import { generateNextPair, generateImage, analyzeProfile } from './services/geminiService';

export default function App() {
  const [state, setState] = useState<AppState>(AppState.WELCOME);
  const [profile, setProfile] = useState<UserProfile>({
    scores: { ...INITIAL_SCORES },
    totalChoices: 0,
    history: []
  });
  const [currentPair, setCurrentPair] = useState<ImagePair | null>(null);
  const [nextPair, setNextPair] = useState<ImagePair | null>(null);
  const [analysis, setAnalysis] = useState<PersonalityAnalysis | null>(null);
  const [loadingMsg, setLoadingMsg] = useState('Thinking...');
  const [error, setError] = useState<string | null>(null);

  const prefetchNextPair = useCallback(async (round: number) => {
    // Add a small delay before prefetching to avoid hammering the API
    await new Promise(resolve => setTimeout(resolve, 1500));
    try {
      const pairData = await generateNextPair(round);
      const [leftUrl, rightUrl] = await Promise.all([
        generateImage(pairData.leftPrompt),
        generateImage(pairData.rightPrompt)
      ]);

      setNextPair({
        left: { id: `l-${round}`, url: leftUrl, prompt: pairData.leftPrompt, weights: pairData.leftWeights },
        right: { id: `r-${round}`, url: rightUrl, prompt: pairData.rightPrompt, weights: pairData.rightWeights }
      });
    } catch (error) {
      console.error("Prefetch error:", error);
    }
  }, []);

  const startGame = async () => {
    setError(null);
    setState(AppState.LOADING);
    setLoadingMsg("Capturing base visions...");
    try {
      const pairData = await generateNextPair(1);
      // Generate images sequentially or with slight gap to respect limits
      const leftUrl = await generateImage(pairData.leftPrompt);
      await new Promise(resolve => setTimeout(resolve, 500));
      const rightUrl = await generateImage(pairData.rightPrompt);

      const initialPair = {
        left: { id: 'l-1', url: leftUrl, prompt: pairData.leftPrompt, weights: pairData.leftWeights },
        right: { id: 'r-1', url: rightUrl, prompt: pairData.rightPrompt, weights: pairData.rightWeights }
      };

      setCurrentPair(initialPair);
      setState(AppState.PLAYING);
      prefetchNextPair(2);
    } catch (error: any) {
      console.error("Start game error:", error);
      const isQuota = error?.message?.includes('429') || error?.status === 429;
      setError(isQuota ? "The style engine is currently busy. Please wait a moment and try again." : "Something went wrong. Please try again.");
      setState(AppState.WELCOME);
    }
  };

  const handleChoice = async (choice: 'left' | 'right') => {
    if (!currentPair) return;

    const chosenWeights = choice === 'left' ? currentPair.left.weights : currentPair.right.weights;
    const newCount = profile.totalChoices + 1;

    const updatedScores = { ...profile.scores };
    Object.keys(updatedScores).forEach((k) => {
      const key = k as keyof typeof updatedScores;
      updatedScores[key] = (updatedScores[key] * profile.totalChoices + chosenWeights[key]) / newCount;
    });

    setProfile(prev => ({
      ...prev,
      scores: updatedScores,
      totalChoices: newCount,
    }));

    if (newCount >= MAX_ROUNDS) {
      finishGame(updatedScores);
      return;
    }

    if (nextPair) {
      setCurrentPair(nextPair);
      setNextPair(null);
      prefetchNextPair(newCount + 2);
    } else {
      setState(AppState.LOADING);
      setLoadingMsg("Creating nuanced variations...");
      try {
        const pairData = await generateNextPair(newCount + 1);
        const leftUrl = await generateImage(pairData.leftPrompt);
        const rightUrl = await generateImage(pairData.rightPrompt);
        setCurrentPair({
          left: { id: `l-${newCount + 1}`, url: leftUrl, prompt: pairData.leftPrompt, weights: pairData.leftWeights },
          right: { id: `r-${newCount + 1}`, url: rightUrl, prompt: pairData.rightPrompt, weights: pairData.rightWeights }
        });
        setState(AppState.PLAYING);
      } catch (err) {
        setError("Round generation timed out. Please try restarting.");
        setState(AppState.WELCOME);
      }
    }
  };

  const finishGame = async (finalScores: any) => {
    setState(AppState.LOADING);
    setLoadingMsg("Identifying your style archetype...");
    try {
      const result = await analyzeProfile(finalScores);
      setAnalysis(result);
      setState(AppState.RESULTS);
    } catch (error) {
      console.error("Analysis error:", error);
      setState(AppState.RESULTS);
    }
  };

  const renderContent = () => {
    switch (state) {
      case AppState.WELCOME:
        return (
          <div className="max-w-xl text-center space-y-12 animate-fade-in">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-extralight tracking-tight text-white leading-tight">
                Find Your <span className="font-bold text-emerald-400">Visual</span> Vibe
              </h1>
              <p className="text-sm md:text-base text-slate-400 font-light tracking-wide leading-relaxed">
                Experience 10 pairs of images that share a subject but differ in soul. Pick the one that resonates most to uncover your personal style profile.
              </p>
              {error && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs uppercase tracking-widest rounded-sm">
                  {error}
                </div>
              )}
            </div>
            <div className="pt-4">
              <button
                onClick={startGame}
                className="group relative inline-flex items-center justify-center px-12 py-3 border border-emerald-500/30 bg-emerald-500/5 text-[11px] font-bold uppercase tracking-[0.3em] text-emerald-400 transition-all duration-300 hover:bg-emerald-500 hover:text-slate-950 rounded-sm"
              >
                Let's Start
              </button>
            </div>
          </div>
        );

      case AppState.LOADING:
        return (
          <div className="flex flex-col items-center gap-8">
            <div className="relative w-12 h-12">
               <div className="absolute inset-0 border border-emerald-500/20 rounded-full animate-ping"></div>
               <div className="absolute inset-0 border-t border-emerald-400 rounded-full animate-spin"></div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <p className="text-[10px] uppercase tracking-[0.4em] text-emerald-500 font-bold">{loadingMsg}</p>
              <p className="text-[8px] uppercase tracking-[0.2em] text-slate-600">Generating unique visual comparisons...</p>
            </div>
          </div>
        );

      case AppState.PLAYING:
        if (!currentPair) return null;
        return (
          <div className="w-full space-y-12 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-white/5 pb-6">
              <div className="space-y-1">
                <h2 className="text-[10px] uppercase tracking-[0.3em] text-emerald-500 font-black">Round {profile.totalChoices + 1}</h2>
                <p className="text-2xl font-light text-slate-100">Which variation feels more "you"?</p>
              </div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">
                {profile.totalChoices + 1} / {MAX_ROUNDS}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12">
              <ImageCard
                image={currentPair.left}
                onSelect={() => handleChoice('left')}
              />
              <ImageCard
                image={currentPair.right}
                onSelect={() => handleChoice('right')}
              />
            </div>
          </div>
        );

      case AppState.RESULTS:
        return (
          <div className="w-full max-w-4xl glass rounded-sm p-8 md:p-16 space-y-16 animate-fade-in border-t border-emerald-500/20">
            <div className="text-center space-y-6">
              <span className="text-[9px] font-bold uppercase tracking-[0.5em] text-emerald-500">Your Style Profile</span>
              <h2 className="text-3xl md:text-5xl font-light tracking-tight text-white">{analysis?.title}</h2>
              <div className="h-px w-12 bg-emerald-500/40 mx-auto"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="order-2 lg:order-1">
                <StatsChart scores={profile.scores} />
              </div>
              <div className="space-y-8 order-1 lg:order-2">
                <p className="text-base text-slate-300 font-light leading-relaxed italic">
                  {analysis?.description}
                </p>
                <div className="flex flex-wrap gap-3">
                  {analysis?.keyTraits.map(trait => (
                    <span key={trait} className="px-3 py-1 bg-slate-800/50 border border-white/5 text-[9px] uppercase tracking-widest text-slate-400">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 pt-8 border-t border-white/5">
              {(Object.keys(TRAIT_LABELS) as (keyof typeof TRAIT_LABELS)[]).map((key) => {
                const val = profile.scores[key];
                return (
                  <div key={key} className="space-y-3">
                    <div className="flex justify-between text-[8px] uppercase font-bold tracking-[0.2em] text-slate-500">
                      <span>{TRAIT_LABELS[key].low}</span>
                      <span>{TRAIT_LABELS[key].high}</span>
                    </div>
                    <div className="relative h-[2px] w-full bg-slate-900">
                      <div
                        className="absolute h-full bg-emerald-500/60 transition-all duration-1000"
                        style={{ left: '50%', width: `${Math.abs(val) * 50}%`, marginLeft: val < 0 ? `-${Math.abs(val) * 50}%` : '0' }}
                      ></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-2 bg-white/10"></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-8">
              <button
                onClick={() => window.location.reload()}
                className="group text-[10px] uppercase tracking-[0.3em] font-bold text-slate-500 hover:text-emerald-400 transition-colors"
              >
                [ Try Again ]
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout>
      {renderContent()}
    </Layout>
  );
}
