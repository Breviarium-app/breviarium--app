// Cleans prayer text and cuts it into short pieces for text-to-speech.

// A piece of a block's raw text: offsets into the raw text, and the cleaned text to speak
export interface TextPiece {
    start: number;
    end: number;
    text: string;
}

// Long utterances get cut off by some engines (and Chrome stops after ~15s), and pausing
// restarts the current piece, so the text is read in short pieces of a sentence or a few lines.
const MAX_CHUNK_LENGTH = 160;

/**
 * Removes the rubric marks that make sense on paper but not out loud:
 * versicle/response signs, antiphon labels, the psalm's mediant/flexa marks and
 * reading instructions that come inside the texts ("Se repite la antífona").
 */
export const cleanForSpeech = (text: string): string => text
    .replace(/se repite la ant[ií]fona\.?/gi, ' ')
    .replace(/[℣℟]\.?/g, ' ')
    .replace(/\b[VR]\/\.?/g, ' ')
    .replace(/\bAnt\.(\s*\d+\.)?/g, ' ')
    .replace(/[*†+_$]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasWords = (text: string): boolean => /[\p{L}\p{N}]/u.test(text);

/**
 * Splits the text on sentence ends, colons, semicolons and line breaks,
 * then joins the pieces back up to `maxLength` characters.
 */
export const splitIntoPieces = (raw: string, maxLength = MAX_CHUNK_LENGTH): TextPiece[] => {
    const pieces: TextPiece[] = [];
    let start = 0;
    const push = (end: number) => {
        const text = cleanForSpeech(raw.slice(start, end));
        if (hasWords(text)) pieces.push({start, end, text});
    };
    for (const match of raw.matchAll(/\n+|(?<=[.!?;:¿¡»])\s+/g)) {
        push(match.index);
        start = match.index + match[0].length;
    }
    push(raw.length);

    const merged: TextPiece[] = [];
    for (const piece of pieces) {
        const last = merged.at(-1);
        if (last && last.text.length + piece.text.length + 1 <= maxLength) {
            merged[merged.length - 1] = {start: last.start, end: piece.end, text: `${last.text} ${piece.text}`};
        } else {
            merged.push(piece);
        }
    }

    // A single sentence longer than the limit is split on words
    return merged.flatMap((piece) => piece.text.length <= maxLength ? [piece] : splitLong(raw, piece, maxLength));
};

const splitLong = (raw: string, piece: TextPiece, maxLength: number): TextPiece[] => {
    const pieces: TextPiece[] = [];
    let start = piece.start;
    let end = piece.start;
    for (const word of raw.slice(piece.start, piece.end).matchAll(/\S+/g)) {
        const wordEnd = piece.start + word.index + word[0].length;
        if (end > start && cleanForSpeech(raw.slice(start, wordEnd)).length > maxLength) {
            pieces.push({start, end, text: cleanForSpeech(raw.slice(start, end))});
            start = piece.start + word.index;
        }
        end = wordEnd;
    }
    if (end > start) pieces.push({start, end, text: cleanForSpeech(raw.slice(start, end))});
    return pieces.filter((p) => hasWords(p.text));
};
