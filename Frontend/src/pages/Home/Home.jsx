import React, { useState, useEffect, useCallback } from 'react';
import { Rocket, ArrowRight } from "phosphor-react"; 
import { FEATURES, SLIDER_IMAGES } from './constants';
import './home.css';

export default function Home() {
  const [current, setCurrent] = useState(0);
  const next = useCallback(() => {
    setCurrent(c => (c === SLIDER_IMAGES.length - 1 ? 0 : c + 1));
  }, []);
  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);
  return (
    <div className="home">
      <section className="hero">
        <h1>Smart English Flashcard & <br /> Quizzes System</h1>
        <h3>Upload documents, SEFQS automatically creates flashcards and <br /> quizzes to boost your retention effectively.</h3>
        <  button className="btn-start">
          <Rocket weight="fill" size={20} />
          Start Learning Now
          <ArrowRight size={20} />
        </button>
      </section>
      <section className="features-grid">
        {FEATURES.map(f => (
          <div className="f-card" key={f.id}>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </section>
      <section className="slider-container">
        <div className="slider-track">
          {SLIDER_IMAGES.map((img, i) => (
            <img 
              key={i} src={img} 
              className={`slide-img ${i === current ? 'active' : ''}`} 
              alt="slide" 
            />
          ))}
        </div>
        
      </section>
    </div>
  );
}

