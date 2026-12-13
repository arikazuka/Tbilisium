'use client';

import PreferencesForm from "./PreferencesForm";
import "./preferences.css";

type Props = {
    onClose: () => void;      // "Maybe later" or saved
    onSaved: (preference: any) => void;
};

// The style quiz shown as a popup
export default function PreferencesPoll({ onClose, onSaved }: Props) {
    return (
        <div className="pref-overlay">
            <div className="pref-card">
                <span className="pref-badge">Personal selection</span>
                <h2>Let us choose for you</h2>
                <p className="pref-intro">
                    Three quick questions and we will show you the pieces that suit your taste.
                </p>

                <PreferencesForm onSaved={onSaved} buttonText="Show my recommendations" />

                <button type="button" className="pref-later" onClick={onClose}>Maybe later</button>
                <p className="pref-warning">
                    Without your answers, recommendations may be less precise.
                </p>
            </div>
        </div>
    );
}
