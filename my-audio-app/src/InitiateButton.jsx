import React from 'react';
import styled from 'styled-components';

const InitiateButton = ({ onClick, isListening, label, subLabel, isConnected }) => {
  const text1 = label || "SYSTEM";
  const text2 = subLabel || "ONLINE";

  // Helper to split text into animated spans
  const renderLetters = (text) =>
    String(text).split('').map((char, index) => (
      <span key={index} className="btn-letter" style={{ animationDelay: `${index * 0.05}s` }}>
        {char === ' ' ? '\u00A0' : char}
      </span>
    ));

  return (
    <StyledWrapper $isConnected={isConnected} $isListening={isListening}>
      <div className="btn-wrapper">
        <button className={`btn ${(isConnected || isListening) ? 'active' : ''}`} onClick={onClick}>
          <svg className="btn-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
          </svg>
          <div className="txt-wrapper">
            <div className="txt-1">{renderLetters(text1)}</div>
            <div className="txt-2">{renderLetters(text2)}</div>
          </div>
        </button>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .btn-wrapper {
    position: relative;
    display: inline-block;
  }

  .btn {
    --border-radius: 24px;
    --padding: 4px;
    --transition: 0.4s;
    --button-color: #101010;
    /* 
       Priority: 
       1. Listening (Red - 340) 
       2. Connected (Green - 120) 
       3. Disconnected (Red - 0)
    */
    --highlight-color-hue: ${props => props.$isListening ? '340deg' : (props.$isConnected ? '120deg' : '0deg')};

    user-select: none;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0.5em 1.5em;
    font-family: "Poppins", "Inter", "Segoe UI", sans-serif;
    font-size: 1rem;
    font-weight: 500;
    white-space: nowrap;

    background-color: var(--button-color);
    color: white;

    box-shadow:
      inset 0px 1px 1px rgba(255, 255, 255, 0.2),
      inset 0px 2px 2px rgba(255, 255, 255, 0.15),
      inset 0px 4px 4px rgba(255, 255, 255, 0.1),
      inset 0px 8px 8px rgba(255, 255, 255, 0.05),
      inset 0px 16px 16px rgba(255, 255, 255, 0.05),
      0px -1px 1px rgba(0, 0, 0, 0.02),
      0px -2px 2px rgba(0, 0, 0, 0.03),
      0px -4px 4px rgba(0, 0, 0, 0.05),
      0px -8px 8px rgba(0, 0, 0, 0.06),
      0px -16px 16px rgba(0, 0, 0, 0.08);

    border: solid 1px #fff2;
    border-radius: var(--border-radius);
    cursor: pointer;

    transition:
      box-shadow var(--transition),
      border var(--transition),
      background-color var(--transition);
  }

  .btn::before {
    content: "";
    position: absolute;
    top: calc(0px - var(--padding));
    left: calc(0px - var(--padding));
    width: calc(100% + var(--padding) * 2);
    height: calc(100% + var(--padding) * 2);
    border-radius: calc(var(--border-radius) + var(--padding));
    pointer-events: none;
    background-image: linear-gradient(0deg, #0004, #000a);
    z-index: -1;
    transition: box-shadow var(--transition), filter var(--transition);
    box-shadow:
      0 -8px 8px -6px #0000 inset,
      0 -16px 16px -8px #00000000 inset,
      1px 1px 1px #fff2,
      2px 2px 2px #fff1,
      -1px -1px 1px #0002,
      -2px -2px 2px #0001;
  }

  .btn::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    pointer-events: none;
    background-image: linear-gradient(
      0deg,
      #fff,
      hsl(var(--highlight-color-hue), 100%, 70%),
      hsla(var(--highlight-color-hue), 100%, 70%, 50%),
      8%,
      transparent
    );
    background-position: 0 0;
    opacity: 0;
    transition: opacity var(--transition), filter var(--transition);
  }

  .btn-letter {
    position: relative;
    display: inline-block;
    color: #fff5;
    animation: letter-anim 2s ease-in-out infinite;
    transition: color var(--transition), text-shadow var(--transition), opacity var(--transition);
  }

  @keyframes letter-anim {
    50% {
      text-shadow: 0 0 3px #fff8;
      color: #fff;
    }
  }

  .btn-svg {
    flex-grow: 1;
    height: 24px;
    margin-right: 0.5rem;
    fill: #e8e8e8;
    animation: flicker 2s linear infinite;
    animation-delay: 0.5s;
    filter: drop-shadow(0 0 2px #fff9);
    transition: fill var(--transition), filter var(--transition), opacity var(--transition);
  }

  @keyframes flicker {
    50% { opacity: 0.3; }
  }

  /* Text Wrapper & States */
  .txt-wrapper {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 6em;
  }

  .txt-1,
  .txt-2 {
    grid-area: 1 / 1;
    word-spacing: -0.1em;
    width: 100%;
    text-align: center;
  }
  
  /* State Management: Active (Listening) vs Idle */
  .txt-1 { opacity: 1; transition: opacity 0.3s ease-in-out; }
  .txt-2 { opacity: 0; transition: opacity 0.3s ease-in-out; }

  .btn.active .txt-1 { opacity: 0; }
  .btn.active .txt-2 { opacity: 1; }

  /* Effects when Active */
  .btn.active .btn-letter {
    animation: focused-letter-anim 1s ease-in-out forwards, letter-anim 1.2s ease-in-out infinite alternate;
  }
  
  @keyframes focused-letter-anim {
    0%, 100% { filter: blur(0px); }
    50% {
      filter: blur(4px) brightness(150%) drop-shadow(0 0 10px hsl(var(--highlight-color-hue), 100%, 70%));
    }
  }

  .btn.active .btn-svg {
    animation-duration: 0.5s;
    fill: hsl(var(--highlight-color-hue), 100%, 70%);
    filter: drop-shadow(0 0 5px hsl(var(--highlight-color-hue), 100%, 70%));
  }

  .btn.active::before {
    box-shadow:
      0 -8px 12px -6px #fff3 inset,
      0 -16px 16px -8px hsla(var(--highlight-color-hue), 100%, 70%, 20%) inset,
      1px 1px 1px #fff3,
      2px 2px 2px #fff1,
      -1px -1px 1px #0002,
      -2px -2px 2px #0001;
  }

  .btn.active::after {
    opacity: 0.6;
    mask-image: linear-gradient(0deg, #fff, transparent);
    filter: brightness(100%);
  }

  /* Hover Effects */
  .btn:hover {
    border: solid 1px hsla(var(--highlight-color-hue), 100%, 80%, 40%);
  }
  .btn:hover .btn-svg {
    fill: #fff;
  }
`;

export default InitiateButton;
