# Troubleshooting

Moved from README.

## Troubleshooting

| Symptom | What to do |
|---|---|
| Banner "cannot run in this project yet" | Run that CLI once in the project folder (see above), then Test again |
| Banner "hit its usage limit" | Default: nothing — the loop continues at the reset time. Or Switch / Check now |
| Start loop says "Nothing can start" | Every todo task waits on a pending task: answer it and Retry, or ▶ Run one task |
| Agents switched but nothing runs | Check the runtime tag in Settings: *works* / *needs setup* / *not found* |
| Dashboard not responding | Look at `.harness/dashboard.log`, then restart `./dashboard.sh` (board state is kept) |
