import React from 'react';
import './ErrorLogo.css';

export default function ErrorLogo ({errorMessage}) {
    return (
        <div className="error-container" role="alert">
            <div className="error-icon" aria-hidden="true">!</div>
            <h3 className="error-message">{errorMessage}</h3>
            <div className="error-footnote">
                Please report back to me at <a href="mailto:gargmu@tcd.ie">gargmu@tcd.ie</a>
            </div>
        </div>
    );
}
