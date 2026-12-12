# Periodic Grid Response

periodicGridResponse(u,v,width,amplitudeU,amplitudeV) wraps phase in cycles, evaluates Gaussian line profiles and combines them as p+q-p*q. Width must be positive; amplitudes finite in [0,1]. The accepted 1.06 drive factor is retained; downstream clamps the result. No geometry or time dependency.
