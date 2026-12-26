import React from "react";

import './Loading.css';

// A miniature of the hero radar, sweeping while work happens.
export default function Loading({loading, message}) {

    if (!loading) return null;
    return (
        <div className="loading" role="status">
            <span className="loading-radar" aria-hidden="true"/>
            <p>{message}</p>
        </div>
    );
}
