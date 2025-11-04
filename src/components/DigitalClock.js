import React, { useState, useEffect } from 'react';
import './DigitalClock.css';

const DigitalClock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    
    return {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      ampm
    };
  };

  const { hours, minutes, seconds, ampm } = formatTime(time);

  return (
    <div className="digital-clock">
      <div className="clock-container">
        <div className="time-display">
          <span className="time-section">{hours}</span>
          <span className="separator">:</span>
          <span className="time-section">{minutes}</span>
          <span className="separator">:</span>
          <span className="time-section">{seconds}</span>
          <span className="ampm">{ampm}</span>
        </div>
      </div>
    </div>
  );
};

export default DigitalClock;