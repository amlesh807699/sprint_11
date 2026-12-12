
import { memo, useState } from "react";
import { Sparkles } from "lucide-react";

function MoodMatcher({ onMovieSuggestion }) {
  const [mood, setMood] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedMood = mood.trim();

    if (!trimmedMood) {
      setError("Please describe your mood first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/mood", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mood: trimmedMood,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "AI recommendation failed."
        );
      }

      if (!data.success || !data.title) {
        throw new Error(
          data.error || "No movie recommendation returned."
        );
      }

      onMovieSuggestion(data.title);
    } catch (err) {
      console.error("Mood Matcher Error:", err);
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mood-section">
      <div className="mood-heading">
        <Sparkles size={23} />
        <h2>AI Mood Matcher</h2>
      </div>

      <p>
        Tell us how you feel. Let AI find your next movie.
      </p>

      <form onSubmit={handleSubmit} className="mood-form">
        <input
          type="text"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          placeholder="I'm feeling sad but want an action movie..."
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !mood.trim()}
        >
          {loading ? "Finding..." : "Find My Movie"}
        </button>
      </form>

      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default memo(MoodMatcher);
