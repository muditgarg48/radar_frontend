import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLoadingCoverLetter, setCoverLetterDetails, setCoverLetterContext, resetCoverLetter } from "../../store/features/additionalDocsSlice";
import DraftComposer from "../../components/DraftComposer/DraftComposer.jsx";
import DraftPaper from "../../components/DraftPaper/DraftPaper.jsx";
import generateDoc from "../../tools/generateDoc.js";
import './CoverLetterSection.css';

export default function CoverLetterSection() {

    const dispatch = useDispatch();
    const { coverLetter, coverLetterContext, coverLetterImprovements, loadingCoverLetter } = useSelector((state) => state.additionalDocs);
    const [letterContext, setLetterContext] = useState(coverLetterContext || "");
    const [error, setError] = useState(null);

    const handleCoverLetterGeneration = async () => {
        setError(null);
        dispatch(resetCoverLetter());
        dispatch(setCoverLetterContext(letterContext));
        dispatch(setLoadingCoverLetter(true));
        try {
            dispatch(setCoverLetterDetails(await generateDoc("/generate-cover-letter", letterContext)));
        } catch (e) {
            setError(e.message);
        }
        dispatch(setLoadingCoverLetter(false));
    };

    return (
        <div id="cover-letter-section">
            <DraftComposer
                id="cover-letter-context"
                label="Anything the letter should mention?"
                placeholder="e.g. I'm relocating to Dublin in March, or I met the hiring manager at a meetup"
                value={letterContext}
                onChange={setLetterContext}
                onSubmit={handleCoverLetterGeneration}
                busy={loadingCoverLetter}
                hasDraft={Boolean(coverLetter)}
                action="Write cover letter"
                error={error}
            />
            <DraftPaper
                id="cover-letter"
                draftKey={coverLetter && JSON.stringify(coverLetter)}
                busy={loadingCoverLetter}
                tips={coverLetterImprovements}
            >
                {coverLetter && <>
                    <p>{coverLetter.greeting}</p>
                    <p>{coverLetter.opening_paragraph}</p>
                    <p>{coverLetter.body_paragraph}</p>
                    <p>{coverLetter.closing_paragraph}</p>
                    <div id="cover-letter-signature">
                        <p>{coverLetter.sign_off}</p>
                        <p>{coverLetter.signature}</p>
                    </div>
                </>}
            </DraftPaper>
        </div>
    );
}
