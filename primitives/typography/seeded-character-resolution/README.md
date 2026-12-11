# Seeded Character Resolution

Call seededCharacterResolution.reveal(word,t,stream,seed,rate). The word has text (ASCII string), start (seconds), positive rate (characters/second), optional scramble (boolean), optional lock (seconds after each character appears; default .135). The last rate argument is the positive refresh frequency in Hz. seed is an unsigned 32-bit value; stream distinguishes words. The result is the visible prefix, with unresolved positions sampled by an integer hash of seed, stream, character index and refresh tick.

isLocked(word,age,index) evaluates the same locking rule. randomLetter(seed,stream,index,tick) returns an uppercase Latin letter. No random strings or frame tables are stored. Seeking and rendering in different orders produce the same result at the same time. This implementation is ASCII-oriented; grapheme shaping and non-Latin replacement alphabets are not implemented.
