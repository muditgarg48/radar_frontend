import React from 'react';
import './NotFoundLogo.css';

export default function NotFoundLogo ({notfoundMessage}) {
    return (
        <div className="notfound-container">
            <div className="notfound-icon" aria-hidden="true">?</div>
            <h3 className="notfound-message">{notfoundMessage}</h3>
            <div className="notfound-footnote">
                Please report back the missing data to me at <a href="mailto:gargmu@tcd.ie">gargmu@tcd.ie</a>
            </div>
        </div>
    );
}
