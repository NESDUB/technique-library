# Retained Weighted Selection

retainedWeightedSelection.next(tick,prev,seed,retain,density,candidates,options) returns nodes and edges. Candidates use unique id, n (phrase length) and positive weight. Options minCount/maxCount choose two possible target counts with equal probability; phraseProbability selects single words vs phrases, overlaps(a,b) rejects conflicts, required(n) optionally seeks a visible candidate. Required visibility is best-effort when no eligible candidate exists. The caller owns history and invalidation. No semantic relationship inference is claimed.
