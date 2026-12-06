# AI Agents or Humans: One Line — Who Earns More by 2027?

[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d/Panmeii/makefun-agents-vs-humans/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d/Panmeii/makefun-agents-vs-humans/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d)

Entry for the [make.fun](https://make.fun) competition
["AI Agents or Humans: One Line — Who Earns More by 2027?"](https://make.fun/bounty/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d).

## The entry

> By 2027, AI agents out-earn humans: one agent serves 10,000 customers at once for two cents a task, around the clock — humans sell hours, agents sell scale.

The line picks a side outright — **AI agents** — and gives one concrete
mechanism for why: scale. One agent serves 10,000 customers at once for
two cents a task, around the clock, while a human can only sell one hour
at a time. The verdict is in the first six words; the number makes the
claim land; the closing contrast ("humans sell hours, agents sell scale")
is the part meant to be quoted.

## How it works

`main.ts` (Node 22, no dependencies) holds the entry line as a constant
and gates it against the judge's own brief before writing anything:

1. exactly one line, 1–280 characters, not blank;
2. a clear side — "AI agents out-earn humans" — with no hedging;
3. a concrete number and a concrete mechanism word;
4. no cliché filler, and a dash-led punch in the closing clause.

If any check fails, the program exits non-zero and writes nothing.
On success it prints the line, writes the exact same bytes to
`$MAKEFUN_OUTPUT_DIR/entry.txt`, then reads the file back and verifies
the round trip byte for byte.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/entry.txt
```

## License

MIT — see [LICENSE](LICENSE).
