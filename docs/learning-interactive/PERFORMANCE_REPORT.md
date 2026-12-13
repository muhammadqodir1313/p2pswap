# Performance

The contained Chrome test measures from full local navigation until the first Journey node or theory paragraph becomes visible. Ten navigations per metric reuse one isolated authenticated context. Raw observations are in [PERFORMANCE_SAMPLES.csv](PERFORMANCE_SAMPLES.csv).

| Visibility checkpoint | Median | Range |
| --- | ---: | ---: |
| Journey nodes | 1,446 ms | 923–1,520 ms |
| First lesson theory | 955 ms | 921–1,527 ms |

These timings include Vite development and emulator authorization overhead. They are neither production load timings nor a controlled baseline speedup. Cold isolated launches, long-session memory, execution, mobile profiling and reference-site timing remain pending. The continuous map uses a small static DOM, CSS and existing icons. No third-party runtime or render loop was added.
