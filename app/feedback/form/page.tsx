'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import RHShell from '@/components/rh/Shell';
import { checkName, checkText } from '@/lib/validate';



export default function FeedbackPage() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    eventId: '',
    eventName: '',
    playerName: '',
    overallRating: 0,
    likelyToAttend: -1,
    nps: -1,
    
    enjoyedMost: '',
    ratings: {
      organization: '',
      scheduling: '',
      venue: '',
      gameQuality: '',
      communityVibe: '',
      hosts: '',
      refreshments: ''
    },
    matchesFair: '',
    enoughPlayTime: '',
    durationAppropriate: '',
    
    improvements: '',
    issuesFaced: '',
    futureEventsWanted: [] as string[],
    preferredDays: [] as string[],
    preferredAreas: [] as string[],
    
    heardFrom: '',
    addToCommunity: '',
    finalSuggestions: '',
    
    threeWords: '', // legacy
    dynamicQuestion: '',
    dynamicAnswer: '',
    otherAreaText: ''
  });

  const handleRatingChange = (category: string, value: string) => {
    setFormData({
      ...formData,
      ratings: { ...formData.ratings, [category]: value }
    });
  };

  const toggleArray = (field: 'futureEventsWanted' | 'preferredDays' | 'preferredAreas', value: string) => {
    const current = formData[field];
    const newArr = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
    setFormData({ ...formData, [field]: newArr });
  };

  const [events, setEvents] = useState<any[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  
  const [customQuestionText, setCustomQuestionText] = useState('WHICH AREA IN THE CITY WOULD YOU PREFER FOR OUR FUTURE EVENTS?');
  const [customQuestionOptions, setCustomQuestionOptions] = useState(['KAKKANAD/TRIKKAKARA', 'THAMMANAM', 'KALOOR / KADAVANTHRA / KATHRIKADAVU', 'TRIPUNITHURA']);

  useEffect(() => {

    const fetchData = async () => {
      try {
        const [evRes, settingsRes] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/feedback/settings')
        ]);
        
        const data = await evRes.json();
        if (data.success) {
          const activeEvents = data.events.filter((e: any) => e.isFeedbackOpen);
          if (activeEvents.length > 0) {
            const activeEvent = activeEvents[0];
            setFormData(prev => ({...prev, eventId: activeEvent.id, eventName: activeEvent.name}));
          }
          setEvents(activeEvents);
        }

        const settingsData = await settingsRes.json();
        if (settingsData.success && settingsData.settings) {
          setCustomQuestionText(settingsData.settings.customQuestionText);
          setCustomQuestionOptions(settingsData.settings.customQuestionOptions);
        }
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setLoadingEvents(false);
      }
    };
    fetchData();
  }, []);

  // Checks for the section on screen; message per field, shown under it
  const [errors, setErrors] = useState<Record<string, string>>({});
  const stepErrors = (n: number): Record<string, string> => {
    const e: Record<string, string> = {};
    if (n === 1) {
      e.playerName = checkName(formData.playerName);
      if (!formData.overallRating) e.overallRating = 'Please rate your overall experience.';
    }
    if (n === 2) e.enjoyedMost = checkText(formData.enjoyedMost);
    if (n === 3) {
      e.improvements = checkText(formData.improvements);
      e.issuesFaced = checkText(formData.issuesFaced);
      if (formData.preferredAreas.includes('Other')) {
        const t = formData.otherAreaText.trim();
        e.otherAreaText = !t ? 'Please tell us which area.' : (new RegExp('\\p{L}', 'u').test(t) ? checkText(t, 'The area name', 80) : 'Please enter an area name.');
      }
    }
    if (n === 4) e.finalSuggestions = checkText(formData.finalSuggestions);
    Object.keys(e).forEach(k => { if (!e[k]) delete e[k]; });
    return e;
  };
  const err = (k: string) => errors[k] ? <span className="reg-field-err" id={`err-${k}`} role="alert">{errors[k]}</span> : null;
  const clearErr = (k: string) => { if (errors[k]) setErrors(prev => { const n = { ...prev }; delete n[k]; return n; }); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const found = stepErrors(step);
    setErrors(found);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      const el = document.getElementById(`fb-${firstBad}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
      return;
    }

    if (step < 4) {
      setStep(step + 1);
      window.scrollTo(0, 0);
      return;
    }
    
    setIsSubmitting(true);
    try {
      const finalPreferredAreas = formData.preferredAreas.map(area => 
        area === 'Other' && formData.otherAreaText.trim() !== '' ? formData.otherAreaText.trim() : area
      );

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          preferredAreas: finalPreferredAreas
        })
      });
      if (res.ok) {
        setIsSuccess(true);
      } else {
        alert("Something went wrong, please try again.");
      }
    } catch (err) {
      alert("Network error, please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Page frame in the new RacketHeads design: navbar, dark header that fades into cream, footer
  const frame = (body: React.ReactNode) => (
    <RHShell page="feedback">
      <section className="page-hero legal-hero book-hero" id="hero">
        <div className="page-hero__inner">
          <h1>Feedback</h1>
          <p className="kicker kicker--light">Help us shape the future of our badminton community in Kochi.</p>
        </div>
      </section>
      <section className="section legal legal--light legal--first legal--solo booking">
        <div className="reg fb">{body}</div>
      </section>
    </RHShell>
  );

  if (isSuccess) {
    return frame(
      <div className="reg-card reg-center reg-done">
        <span className="reg-tag">Feedback received</span>
        <h1>Thank you!</h1>
        <p className="reg-sub">
          Thank you for being part of {formData.eventName ? `our ${formData.eventName} session` : 'our badminton community session'}! Your insights directly help us curate better matchups, timings, and court experiences.
        </p>
        <a className="reg-btn" href="/">Return to Homepage</a>
      </div>
    );
  }

  const renderStarRating = (value: number, onChange: (v: number) => void) => (
    <div className="fb-stars" role="radiogroup" aria-label="Overall rating">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          onClick={() => onChange(star)}
          className={`fb-star ${value >= star ? 'is-on' : ''}`}
        >
          <Star />
        </button>
      ))}
    </div>
  );

  const renderLinearScale = (value: number, onChange: (v: number) => void) => (
    <>
      <div className="fb-scale-ends"><span>0 · Not likely</span><span>10 · Very likely</span></div>
      <div className="fb-scale" role="radiogroup">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
          <button
            key={num}
            type="button"
            role="radio"
            aria-checked={value === num}
            onClick={() => onChange(num)}
            className={`reg-opt ${value === num ? 'is-on' : ''}`}
          >
            {num}
          </button>
        ))}
      </div>
    </>
  );

  const renderRadioGrid = (label: string, category: string) => (
    <div className="fb-row">
      <b>{label}</b>
      <div className="fb-pills" role="radiogroup" aria-label={label}>
        {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'].map(option => {
          const isSelected = (formData.ratings as any)[category] === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleRatingChange(category, option)}
              className={`reg-opt ${isSelected ? 'is-on' : ''}`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderSelectButtons = (options: string[], value: string, onChange: (v: string) => void) => (
    <div className="fb-pills" role="radiogroup">
      {options.map(option => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className={`reg-opt ${value === option ? 'is-on' : ''}`}
        >
          {option}
        </button>
      ))}
    </div>
  );

  const renderCheckboxes = (options: string[], field: 'futureEventsWanted' | 'preferredDays' | 'preferredAreas') => (
    <div className="fb-checks">
      {options.map(option => {
        const isSelected = formData[field].includes(option);
        return (
          <label key={option} className={`reg-opt fb-check ${isSelected ? 'is-on' : ''}`}>
            <input type="checkbox" checked={isSelected} onChange={() => toggleArray(field, option)} />
            <span className="fb-box" aria-hidden="true" />
            {option}
          </label>
        );
      })}
    </div>
  );

  const sectionHead = (n: number, title: string, sub: string) => (
    <div className="fb-head">
      <span className="reg-tag">Section {n} of 4</span>
      <h2>{title}</h2>
      <p className="reg-sub">{sub}</p>
    </div>
  );

  if (loadingEvents) {
    return frame(
      <div className="reg-card reg-center">
        <div className="reg-loading"><span className="reg-spin" />Loading Feedback Form...</div>
      </div>
    );
  }

  if (events.length === 0) {
    return frame(
      <div className="reg-card reg-center reg-done">
        <span className="reg-tag">Player survey</span>
        <h1>Feedback closed</h1>
        <p className="reg-sub">
          There are currently no active events accepting feedback. Please check back after the upcoming weekend session!
        </p>
        <a className="reg-btn" href="/">Return to Homepage</a>
      </div>
    );
  }

  return frame(
    <>
      <div className="fb-steps" aria-label={`Section ${step} of 4`}>
        {[1, 2, 3, 4].map(i => <span key={i} className={step >= i ? 'is-on' : ''} />)}
      </div>

      <form onSubmit={handleSubmit} className="reg-card reg-form" noValidate>
        {step === 1 && (
          <div className="fb-step-in" key="s1">
            {sectionHead(1, 'Overall Experience', 'Your general feel for the event')}

            <div className="fb-q">
              <label className="reg-label" htmlFor="fb-playerName">Your Name</label>
              <input
                id="fb-playerName"
                required
                type="text"
                maxLength={60}
                aria-invalid={!!errors.playerName}
                value={formData.playerName}
                onChange={(e) => { clearErr('playerName'); setFormData({...formData, playerName: e.target.value}); }}
                onBlur={(e) => { const m = e.target.value.trim() ? checkName(e.target.value) : ''; setErrors(prev => ({ ...prev, ...(m ? { playerName: m } : {}) })); }}
                placeholder="Enter your name..."
                className="reg-input"
                autoComplete="name"
              />
              {err('playerName')}
            </div>

            <div className="fb-q">
              <span className="reg-label">1. How would you rate your overall experience at {formData.eventName ? formData.eventName : 'our event'}?</span>
              <div id="fb-overallRating" tabIndex={-1}>{renderStarRating(formData.overallRating, (v) => { clearErr('overallRating'); setFormData({...formData, overallRating: v}); })}</div>
              {err('overallRating')}
            </div>

            <div className="fb-q">
              <span className="reg-label">2. How likely are you to attend our next event?</span>
              {renderLinearScale(formData.likelyToAttend, (v) => setFormData({...formData, likelyToAttend: v}))}
            </div>

            <div className="fb-q">
              <span className="reg-label">3. How likely are you to recommend our community to friends?</span>
              {renderLinearScale(formData.nps, (v) => setFormData({...formData, nps: v}))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fb-step-in" key="s2">
            {sectionHead(2, 'Event Experience', 'Ratings and match opportunities')}

            <div className="fb-q">
              <label className="reg-label" htmlFor="fb-enjoyedMost">4. What did you enjoy the most about the event?</label>
              <textarea
                id="fb-enjoyedMost"
                rows={3}
                maxLength={1000}
                aria-invalid={!!errors.enjoyedMost}
                value={formData.enjoyedMost}
                onChange={e => { clearErr('enjoyedMost'); setFormData({...formData, enjoyedMost: e.target.value}); }}
                className="reg-input"
                placeholder="Tell us what you loved..."
              />
              {err('enjoyedMost')}
            </div>

            <div className="fb-q">
              <span className="reg-label">5. How would you rate the following?</span>
              <div className="fb-grid">
                {renderRadioGrid("Event organization", "organization")}
                {renderRadioGrid("Match scheduling", "scheduling")}
                {renderRadioGrid("Venue", "venue")}
                {renderRadioGrid("Quality of games", "gameQuality")}
                {renderRadioGrid("Community vibe", "communityVibe")}
                {renderRadioGrid("Hosts/Organizers", "hosts")}
                {renderRadioGrid("Refreshments", "refreshments")}
              </div>
            </div>

            <div className="fb-q">
              <span className="reg-label">6. Were the matches fair and balanced?</span>
              {renderSelectButtons(['Yes', 'Mostly', 'Somewhat', 'No'], formData.matchesFair, (v) => setFormData({...formData, matchesFair: v}))}
            </div>

            <div className="fb-q">
              <span className="reg-label">7. Did you have enough opportunities to play?</span>
              {renderSelectButtons(['Yes', 'Mostly', 'Not really'], formData.enoughPlayTime, (v) => setFormData({...formData, enoughPlayTime: v}))}
            </div>

            <div className="fb-q">
              <span className="reg-label">8. Was the duration of the event appropriate?</span>
              {renderSelectButtons(['Too Short', 'Just Right', 'Too Long'], formData.durationAppropriate, (v) => setFormData({...formData, durationAppropriate: v}))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="fb-step-in" key="s3">
            {sectionHead(3, 'Improvement', 'Suggestions and preferred timings')}

            <div className="fb-q">
              <label className="reg-label" htmlFor="fb-improvements">9. What could we improve for the next event?</label>
              <textarea
                id="fb-improvements"
                rows={3}
                maxLength={1000}
                aria-invalid={!!errors.improvements}
                value={formData.improvements}
                onChange={e => { clearErr('improvements'); setFormData({...formData, improvements: e.target.value}); }}
                className="reg-input"
                placeholder="Tell us where we can do better..."
              />
              {err('improvements')}
            </div>

            <div className="fb-q">
              <label className="reg-label" htmlFor="fb-issuesFaced">10. Did you face any issues during the event?</label>
              <textarea
                id="fb-issuesFaced"
                rows={3}
                maxLength={1000}
                aria-invalid={!!errors.issuesFaced}
                value={formData.issuesFaced}
                onChange={e => { clearErr('issuesFaced'); setFormData({...formData, issuesFaced: e.target.value}); }}
                className="reg-input"
                placeholder="Any hiccups, court issues, or confusion?"
              />
              {err('issuesFaced')}
            </div>

            <div className="fb-q">
              <span className="reg-label">11. What time slot would be most convenient for you?</span>
              {renderCheckboxes(['9-11am', '10am-12pm', '4-6pm', '5-7pm', '6-8pm'], 'futureEventsWanted')}
            </div>

            <div className="fb-q">
              <span className="reg-label">12. Which days do you prefer for future events?</span>
              {renderCheckboxes(['Saturday Morning', 'Saturday Evening', 'Sunday Morning', 'Sunday Evening', 'Weekday Evenings'], 'preferredDays')}
            </div>

            <div className="fb-q">
              <span className="reg-label">13. {customQuestionText}</span>
              {renderCheckboxes([...customQuestionOptions, 'Other'], 'preferredAreas')}
              {formData.preferredAreas.includes('Other') && (
                <input
                  id="fb-otherAreaText"
                  type="text"
                  placeholder="Please specify"
                  aria-label="Other area"
                  maxLength={80}
                  aria-invalid={!!errors.otherAreaText}
                  value={formData.otherAreaText}
                  onChange={e => { clearErr('otherAreaText'); setFormData({...formData, otherAreaText: e.target.value}); }}
                  className="reg-input"
                />
              )}
              {formData.preferredAreas.includes('Other') && err('otherAreaText')}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="fb-step-in" key="s4">
            {sectionHead(4, 'Community', 'Outreach & final notes')}

            <div className="fb-q">
              <span className="reg-label">14. How did you hear about us?</span>
              {renderSelectButtons(['Instagram', 'Friend', 'WhatsApp', 'LinkedIn', 'Other'], formData.heardFrom, (v) => setFormData({...formData, heardFrom: v}))}
            </div>

            <div className="fb-q">
              <label className="reg-label" htmlFor="fb-finalSuggestions">15. Any final suggestions or message for our team?</label>
              <textarea
                id="fb-finalSuggestions"
                rows={3}
                maxLength={1000}
                aria-invalid={!!errors.finalSuggestions}
                value={formData.finalSuggestions}
                onChange={e => { clearErr('finalSuggestions'); setFormData({...formData, finalSuggestions: e.target.value}); }}
                className="reg-input"
                placeholder="Drop a note for the organizers..."
              />
              {err('finalSuggestions')}
            </div>
          </div>
        )}

        <div className="fb-nav">
          {step > 1 && (
            <button
              type="button"
              className="reg-btn reg-btn--ghost"
              onClick={() => { setStep(step - 1); window.scrollTo(0, 0); }}
            >
              Back
            </button>
          )}
          <button type="submit" className="reg-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <><span className="reg-spin" style={{ width: 18, height: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,.35)', borderTopColor: '#fff' }} />Submitting...</>
            ) : step < 4 ? 'Next section' : 'Submit feedback'}
          </button>
        </div>
      </form>
    </>
  );
}
