// src/utils/speech.js
// Spoken voice alerts so drivers never need to look at the screen

import * as Speech from 'expo-speech';

/**
 * Speaks a message out loud.
 * Stops any current speech first so alerts don't pile up on top of each other.
 */
export function speak(message) {
  Speech.stop();
  Speech.speak(message, {
    language: 'en',
    pitch: 1.0,
    rate: 0.95, // slightly slower = clearer while driving
  });
}

/**
 * Speaks the appropriate warning for a given risk score.
 */
export function speakRiskAlert(riskScore) {
  if (riskScore >= 80) {
    speak('Danger. Very high hydroplaning risk. Reduce speed immediately.');
  } else if (riskScore >= 65) {
    speak('Warning. High hydroplaning risk. Slow down and avoid sharp turns.');
  } else if (riskScore >= 35) {
    speak('Caution. Moderate hydroplaning risk. Reduce your speed.');
  }
}

/**
 * Speaks a route hazard warning, e.g. "Heavy rain in 8 kilometers ahead."
 */
export function speakRouteHazard(distanceKm, description) {
  speak(`${description} in ${Math.round(distanceKm)} kilometers ahead. Stay alert.`);
}

export function stopSpeaking() {
  Speech.stop();
}
