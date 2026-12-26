# context-view

The context window as a plugin: one row in the band above the prompt,
drawn the way Claude Code draws its own meters. The cells the context
fills come first in `▰`, the window left in dim `▱`, and the reserve
auto-compact keeps at the window's end in dim `▰`; then the percentage
used, the tokens over the window, and the tokens left before auto-compact,
joined by Claude Code's byline separator.

    ▰▰▰▰▰▰▰▰▱▱▱▱▱▱▱▱▱▰▰▰  42% · 84.1k/200k tokens · 82.9k until auto-compact

The window is the one auto-compact runs at, as `/context` and the status
line count it, which can be smaller than the model's.

The row is for you. With the `awareness` option on, Claude itself reads
the same figures, as one line with your prompts and after its tool
results, from the point you set, such as 200k tokens: see
[Telling Claude](#telling-claude).

The row follows the session after every main-thread turn and after every
request of a running turn, so it moves while a long turn works; a
subagent's requests are left out. It reads the window again whenever the
window itself moves: after `/clear`, a resume or a branch, a compaction
(`/compact`, auto-compact, or a plugin's), a model switch (`/model`, the
picker, the Model row of `/config`, a fallback), a change to auto-compact
(`/autocompact`, or the `/config` rows that turn it on and off and size its
window), and as each turn's first request leaves, since it is with a
session's first prompt that Claude Code settles the window its default,
`auto`, stands for. The engine can land those after the hook that sees
them has returned, so the row reads them a tenth of a second later, and
twice more after that for a busy machine; a change several hooks hear, as
`/model` is, is read those three times and no more.

Every two seconds the row also compares the engine's live figures with its
reading, without asking for a breakdown, so a change the module hooks no
event for, such as a rewound conversation, shows within two seconds. Every
fifth of those checks does ask for one, since nothing else says which
window auto-compact runs at, so a window that moves with no event shows
within ten seconds: one that managed settings change while the session
runs (from Claude Code 2.1.352), one that Claude Code raises for a
conversation whose tools and instructions fill much of it, or auto-compact
turned off in a settings file rather than in `/config`.

A request in which Claude consulted the advisor is read differently. The
API runs the advisor inside that one request, the main model reading the
conversation once before the advice and again after it, and reports the
request's usage summed over those passes, so its count is about twice the
window's. For such a request the row takes the engine's own figure, the
last pass, as the status line and `/context` count it, and reads it again
a tenth of a second later and twice more, in case the engine lands it
late; it never shows the summed count, not even for a moment.

Until a response of the window has landed (a new session, and the window
after `/clear` or a compaction), the row shows the engine's local
estimate, the total `/context` shows, each figure marked with `~` as
Claude Code marks an approximation; here on a 1M window that compacts only
at its end:

    ▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▰  ~3% · ~33.4k/1m tokens · ~933.6k until auto-compact

A 1M model left at `auto` can draw this way too, until a session's first
prompt: up to then the engine answers a mod with the model's whole window,
though `/context` already names the 400k that `auto` stands for.

`/context-view` hides the row and shows it again, at once even while a
turn runs, leaving `Context view hidden` or `Context view shown` in the
transcript. `/context-view hide` and `/context-view show` (or `off` and
`on`) set it whatever it was, and any other word is answered with
`Usage: /context-view [show|hide]`. The choice holds in later sessions.

The meter and the percentage are drawn in the blue Claude Code fills its
usage meters with, the tokens and the headroom dim. From six tenths of the
way to the auto-compact threshold they turn to Claude Code's warning
colour, the headroom with them, and within the last 20k tokens before it,
where Claude Code's own line under the prompt appears, to its error
colour; past the threshold the headroom reads `auto-compact next`. The
headroom counts the last reply too, which the next request carries, as
Claude Code counts it toward its threshold. Every colour is a theme key
(`permission`, `warning`, `error`, and the dim text's), so the row follows
the dark, light, daltonized and ANSI themes; nothing is bold.

The reserve is the one `/context` draws. Where Claude Code compacts only
once the API refuses a full window, as it runs a 200k model with no
compaction window set, `/context` keeps none and neither does the row: the
headroom counts down to the window's end.

    ▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▱▱▱▱  80% · 160k/200k tokens · 40k until auto-compact

The meter spans the window auto-compact runs at, the tokens are over it,
and the percentage is of it, as `/context` counts and, from Claude Code
2.1.336, the status line's `used_percentage`. From Claude Code 2.1.334 that
window is 400k tokens for a current 1M model, until `/autocompact 1m` or
the Auto-compact window row of `/config` sets another:

    ▰▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱▰▰  ~8% · ~33.4k/400k tokens · ~333.6k until auto-compact

A window set smaller still (`/autocompact 150000`, or `autoCompactWindow`)
fills sooner:

    ▰▰▰▰▱▱▱▱▱▱▱▱▱▱▱▱▰▰▰▰  ~23% · ~33.9k/150k tokens · ~83.1k until auto-compact

With auto-compact off, the row counts against the model's whole window, as
the status line does, whatever window is set for auto-compact. The reserve
is then the room Claude Code keeps for a reply and for a manual `/compact`,
and the headroom counts down to where it stops sending requests (`92.9k
before the limit`), then asks for `run /compact to continue` as Claude
Code's own line does.

The row starts at the prompt's text column, where the hints under the
prompt start, and runs to the end of the columns Claude Code gives the
band, which leave out the `[-]` it draws at the band's right end. As the
band narrows, the meter steps down from 20 cells to 12 and 8, as Claude
Code's progress rows narrow their bars, and every word stays; once even
that does not fit, the headroom goes, then the tokens, the meter widening
again each time, and the percentage stays. In Ghostty the meter is drawn
in `█` and `░`, as Claude Code draws its own there; the Desktop app and
the VS Code extension, which draw the band too, keep the pills. Nothing is
drawn while a survey holds the band, while the row is hidden, or while the
engine has neither a figure nor an estimate. From Claude Code 2.1.323 each
mod has a row of its own in the band, stacked in the order the mods run
in, and `ctrl+x ctrl+a` folds them all into one line, whatever
`/context-view` says. Before that the mods shared one drawing, so the row
still hands on what lies beneath it, and there what the mods after this
one draw stays below the row.

Counts print as Claude Code prints them (`84.1k`, `200k`, `1m`). The
percentage is the status line's: the last response's input tokens over
the window, to the nearest whole. Before Claude Code 2.1.336 the status
line counted over the model's whole window, so there it reads lower than
the row and `/context` wherever auto-compact's window is smaller. Claude
Code's own `context used` line, which it shows instead of a countdown
where compaction waits for the API, counts against the window less the
room it keeps for a reply, so it reads higher (`89% context used` where
the row reads 80%). The threshold and the reserve come from the breakdown
`/context` draws, estimated locally with no request sent; where no
breakdown answers, the model's window and the 33k Claude Code usually
keeps stand in. A reading the engine cannot give, a command it will not
register, and a choice it cannot save go to the debug log (`claude
--debug`) under the plugin's name, and the row keeps its last reading. A
choice the store cannot read back leaves the row as it was.

Where Claude Code's built-in guard runs, with managed settings or a Team
or Enterprise plan, the settings-hook events (`classic.*`) and
`session.compact` don't reach a mod a person installs. The row also
follows `/clear`, `/resume`, `/branch`, `/compact` and `/model` through the
commands themselves and a model picked in `/config` through its row, and
the check every two seconds covers the rest, an auto-compaction among
them.

`hooks/register.ts` is the module; everything under `hooks/` is its parts,
importing `claude-code` and one another alone. `types/index.d.ts` declares
the values the module keeps in `$.state`, so they survive a hot reload and
each write draws the row again.

## Telling Claude

Claude reads none of the row. With the `awareness` option on, it reads
the same figures as one line of its own, so it knows how much room is
left before auto-compact and can plan its work around it:

    context-view: your context holds 212.3k/400k tokens (53%); 154.7k until auto-compact

The line goes with each prompt you send, and after the results of Claude's
own tool calls while a turn runs, once the context has reached the point
the options set. With a prompt it is there every time; after a tool result
only when the context has grown by `awarenessStep` since Claude was last
told, when the row changes colour, or when the context has shrunk, as
after a compaction, so a turn of many small calls carries a handful of
lines, not one a call. Results that land together, from one request,
carry it once, and a reload of the module, as turning the option on again
in `/config` makes, starts afresh: the next tool result tells Claude
again. Its figures are the row's: an estimate is marked `~`, past the
threshold the line ends `auto-compact next`, and with auto-compact off it
says so and counts down to the limit (`auto-compact off, 92.9k before the
limit`). A session's first prompt can carry the model's whole window, as
the row shows it until that prompt is sent; the next tool result tells
Claude the window it settled. A subagent's tool results, a call another
plugin makes, and a call that was refused carry nothing, and nothing is
added before the first reading. The line does not depend on the row: it is
there while the row is hidden too.

The line is added with the prompt or after the tool result, as a settings
hook's context is, and is never changed afterwards. The system prompt and
everything before the line stay as they were, so the prompt cache keeps
matching.

Each option is a row in `/config`, and `/plugin configure
context-view@context-view` sets them together:

| option | `/config` row | what it does | default |
| --- | --- | --- | --- |
| `awareness` | Tell Claude its context | Turns the line on. | off |
| `awarenessFrom` | Tell Claude from (tokens held) | Claude is told once its context holds this many tokens, such as `200000`. `0` leaves this out. | `0` |
| `awarenessWithin` | Or within (tokens of auto-compact) | Claude is also told once auto-compact is this many tokens away or nearer, such as `100000`, whichever of the two comes first. `0` leaves this out; with both left out, Claude is told from the start. | `0` |
| `awarenessStep` | Tell again every (tokens) | How much the context grows before a tool result tells Claude again. `0` tells it after each tool result once the context has grown at all. | `20000` |
| `awarenessAt` | Tell Claude after | `prompts-and-tool-results`, `prompts` or `tool-results`. | `prompts-and-tool-results` |

They are kept in your settings under `pluginConfigs`, so Claude is told
from 200k tokens on with

```json
{
  "pluginConfigs": {
    "context-view@context-view": {
      "options": {
        "awareness": true,
        "awarenessFrom": 200000
      }
    }
  }
}
```

A count the context never holds tells Claude nothing: auto-compact runs
first. Under the 400k window a 1M model has by default from Claude Code
2.1.334, where it runs at about 367k, `400000` is such a count, while
`awarenessWithin` counts back from the threshold wherever it stands.

A change in `/config` reloads the module with the new values. With
`awareness` off, as it is by default, the module hooks neither prompts nor
tool calls.

## What it changes

With `awareness` off, as it is by default, nothing but the band. Apart
from drawing the row and answering its own `/context-view`, every hook
passes its event on and hands back what Claude Code, and any settings hook
or mod after it, answered, unchanged: no prompt, tool call, permission,
setting, command, compaction or first message of a session is rewritten,
answered, refused or added to. With `awareness` on, one thing more: the
line for Claude is added with a prompt or after a tool result, after
whatever else was added there, while the prompt, the call and its result
stay as they were. The hooks listed below that sit on a settings-hook
event, or on an event that is also the name of a call on `$`, say so, and
what each does there.

## What it hooks

| event | what the hook does |
| --- | --- |
| `session.start` | Registers `/context-view`; once the session is up, reads which marks the terminal draws the meter with, copies the person's choice from the store, takes the first reading, and starts the check of the engine's live figures every two seconds, the window auto-compact runs at with every fifth. Hands back the start's own answer. |
| `classic.SessionStart` of `clear`, `resume`, `fork` | Copies the choice again and takes a reading, as those reset `$.state`, and reads again once a resumed session has been swapped in. A settings-hook event, and the hook changes nothing in it: it passes the event on with `return next(e)`, so the SessionStart hooks in your settings run as they would without the mod, and what they answer (context for Claude, a session title, the session's first message, paths to watch) reaches the session as they wrote it. |
| `classic.PostModelSwitch` | Reads the new model's window once the engine has moved to it. A settings-hook event, and the hook changes nothing in it: it passes the event on with `return next(e)`, so the PostModelSwitch hooks in your settings run, and the context they add reaches Claude, as without the mod. |
| `session.measure` of `context` | After a main-thread turn whose context moved: takes a reading, the fill from the figures the engine pushed. A measurement that moved another unit alone, the rate limits, the cost or the prompt cache, does not reach the hook. |
| `turn.step` | As the first request of a main-loop turn leaves: reads the window again, since Claude Code settles the one `auto` stands for with a session's first prompt. After each request of the main loop: the input tokens it was answered over are the fill at that moment; for a request in which the API ran a tool of its own (the advisor), whose usage is the loop's sum, the engine's own figure instead. The response streams through as it came and is handed back unchanged. |
| `session.compact` of `manual`, `auto`, `plugin` | After a compaction of the main window that stands (not one computed ahead of time, a subagent's, or one vetoed): reads the window once the engine has landed it. The event is also the call `$.session.compact`, so the hook sees a compaction whoever asks for it, `/compact`, auto-compact or another plugin; it never skips, rewrites or answers one, and hands back what Claude Code answered. Where the built-in guard holds the event back, `/compact` is followed through its command, below. |
| `config.set` of `autoCompact`, `autoCompactWindow`, `model` | Reads the window once `/config` has turned auto-compact on or off, sized its window (the row Claude Code 2.1.334 added), or switched the model, as `/model` with a name also does through that row. The event is also the call `$.config.set`, so the hook sees those three rows change whoever changes them; it passes the change on with `return next(e)` and hands back what Claude Code answered, a refusal included. |
| `command.run` of `clear`, `resume`, `branch` | Passes the command on, then copies the choice again and reads the window, as the `classic.SessionStart` hook does where the guard holds that event back. The event is also the call `$.command.run`, so the hook sees these three commands whoever runs them, you or another plugin; it never answers or rewrites one, and hands back Claude Code's own result. |
| `command.run` of `autocompact`, `compact`, `model` | Passes the command on, then reads the window it set or compacted. As above, it sees these commands whoever runs them, never answers or rewrites one, and hands back Claude Code's own result. |
| `command.run` of `context-view` | Answers the plugin's own command: hides or shows the row as asked, keeps the choice in the store, and says which. |
| `ui.render` of `AbovePrompt` | Draws the plugin's row of the band, over what lies beneath it: nothing from Claude Code 2.1.323, where each mod has a row of its own, and before that what the mods after it draw. Passes while a survey holds the band, while the row is hidden, and while there is nothing to draw. |
| `prompt.submit` | Hooked only with `awareness` on and `awarenessAt` other than `tool-results`. Once the options say Claude is told, adds the line to what Claude reads with the prompt, after any context another hook added, and passes the prompt on as typed; you never see the line. |
| `tool.call` | Hooked only with `awareness` on and `awarenessAt` other than `prompts`. Lets the call run, then, for a call Claude made in the main conversation that was not refused, adds the line after the result when it is due, and hands back the result otherwise as Claude Code answered it. The event is also the call `$.tool.call`, and a call another plugin makes gets nothing, as no line reaches Claude from it. |

## What it calls on `$`

`clock.after` (the readings after a change the engine lands late),
`clock.every` (the check of the live figures), `command.register`,
`env.get` (`TERM` and `TERM_PROGRAM`, once a load, to tell Ghostty),
`session.usage` (with `breakdown: 'summary'`, estimated locally; the plain
figures for the check every two seconds, and where that fails),
`state.get`, `state.set`, `store.get`, `store.set`, `ui.log` (to the debug
log alone) and `ui.resolve`.

## What it reads and sends

It reads the session's own context figures through `$.session.usage`, the
`TERM` and `TERM_PROGRAM` environment variables, its options, and the one
choice it keeps in its store; it writes that choice to its store and its
failures to the debug log. It reads no file, starts no process, calls no
model and makes no network request. With `awareness` off nothing it reads
leaves the machine; with it on, the line for Claude goes to the model with
the rest of the conversation Claude Code sends, and nowhere else.

## Try it

```sh
claude --plugin-dir /path/to/context-view
```

The row appears above the prompt as soon as the session is up: the
estimate in a new session, the restored figure in a resumed one. To try
the line for Claude, turn on `Tell Claude its context` in `/config`; for a
plugin loaded this way the options are kept under `pluginConfigs` as
`context-view`. Claude Code 2.1.290 or later; tested on 2.1.358.

## Install

This repository is its own marketplace. In a Claude Code session:

```text
/plugin install context-view --marketplace kongyo2/context-view
```

Typed at the prompt on Claude Code 2.1.339 or later, that adds the
marketplace and installs the plugin for you in every project, asking
nothing. Pasted, or on an earlier version, it asks for `y` to add the
marketplace and then for a scope. The row appears at once, and `awareness`
stays off until you turn it on. Or a step at a time, the last of them
needed only before 2.1.339:

```text
/plugin marketplace add kongyo2/context-view
/plugin install context-view@context-view
/reload-plugins
```

## Testing

    claude plugin test .

Each file under `tests/` covers the file of its name under `hooks/`.
`tests/register.test.ts` drives the module through a session's events (the
start, the estimate before the first response, measurements, a running
turn's requests and their replies, the window a session's first prompt
settles, a request that consulted the advisor and one whose figure lands
late, `/clear`, a resume, a branch, compactions of each kind, a model
switch, the three rows of `/config` and `/autocompact`, a change several
hooks hear, a rewind, a window that moves with no event, a reading that
resolves late, `/context-view` and its words, a survey, another mod's row
and what lies beneath this one's, the built-in guard holding back the
settings-hook events and a compaction, what each hook hands back, failed
readings, refused calls, Ghostty) on the terminal, the desktop and VS
Code, and through prompts and tool results with `awareness` off and on
(from 400k tokens of a 1M window that compacts only at its end, within 50k
of auto-compact, the step, the row's colours, a shrunk context, results
that land together, a reload, after prompts or tool results alone, a
refused call, a session's first turn, auto-compact off, an estimate, no
reading); `tests/views/band.test.ts` reads the drawn row at each width and
level, as an estimate, and over a window smaller than the model's, and
`tests/awareness/` reads the options and the line for Claude.

    claude plugin validate --strict .claude-plugin/plugin.json

reports what the module hooks and calls and, from Claude Code 2.1.323,
type-checks the module and its tests against that build's declarations;
`claude plugin validate .` reads this folder as the marketplace it also
is.
