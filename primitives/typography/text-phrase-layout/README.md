# Text Phrase Layout

layoutTextPhrases(ctx,paragraphs,cfg,maxPhraseWords=3) consumes a configured Canvas font, array of paragraph strings (blank lines separate paragraphs), column positions (columnX or left/right), columnWidths, baseline, lineHeight, paragraphGap, and optional maxPhraseWidth and phrasePadding. It returns lines and candidate nodes with stable local IDs, token spans, weights and bounds. English stopword weighting and whitespace tokenization are heuristics, not semantic inference; font metrics depend on the environment.
