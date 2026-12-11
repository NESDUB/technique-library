# Connected Random Graph

sampleConnectedGraph(count,density,r) takes a nonnegative integer vertex count, density in [0,1], and a random generator returning [0,1). It creates a shuffled spanning tree and samples remaining pairs without replacement until max(count−1,round(density*count*(count−1)/2)) edges are reached. Output uses vertex indices with a<b. The spanning-tree constraint means low requested density may be exceeded. This is not a uniform sampler over all connected graphs.
