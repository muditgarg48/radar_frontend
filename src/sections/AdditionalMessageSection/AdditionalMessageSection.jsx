import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setLoadingAdditionalMessage, setAdditionalMessageDetails, setAdditionalMessageContext, resetAdditionalMessage } from "../../store/features/additionalDocsSlice.js";
import DraftComposer from "../../components/DraftComposer/DraftComposer.jsx";
import DraftPaper from "../../components/DraftPaper/DraftPaper.jsx";
import generateDoc from "../../tools/generateDoc.js";

export default function AdditionalMessageSection() {

    const dispatch = useDispatch();
    const { additionalMessage, additionalMessageContext, additionalMessageImprovements, loadingAdditionalMessage } = useSelector((state) => state.additionalDocs);
    const [addMsgContext, setAddMsgContext] = useState(additionalMessageContext || "");
    const [error, setError] = useState(null);

    const handleAdditionalMsgGeneration = async () => {
        setError(null);
        dispatch(resetAdditionalMessage());
        dispatch(setAdditionalMessageContext(addMsgContext));
        dispatch(setLoadingAdditionalMessage(true));
        try {
            dispatch(setAdditionalMessageDetails(await generateDoc("/generate-additional-msg", addMsgContext)));
        } catch (e) {
            setError(e.message);
        }
        dispatch(setLoadingAdditionalMessage(false));
    };

    return (
        <div id="additional-msg-section">
            <DraftComposer
                id="additional-msg-context"
                label="Where will this message go?"
                placeholder="e.g. the 'Anything else you'd like to share?' box, or a LinkedIn note to the recruiter"
                value={addMsgContext}
                onChange={setAddMsgContext}
                onSubmit={handleAdditionalMsgGeneration}
                busy={loadingAdditionalMessage}
                hasDraft={Boolean(additionalMessage)}
                action="Write message"
                error={error}
            />
            <DraftPaper
                id="additional-msg"
                draftKey={additionalMessage}
                busy={loadingAdditionalMessage}
                tips={additionalMessageImprovements}
            >
                {additionalMessage && <p>{additionalMessage}</p>}
            </DraftPaper>
        </div>
    );
}
