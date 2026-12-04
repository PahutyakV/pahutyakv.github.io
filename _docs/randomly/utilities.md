---
title: Utility Modules
description: Randomly modules for distributions, enums, dates, colors, strings, passwords, Lorem Ipsum, names and nicknames.
---

# Utility Modules

Small modules for specific data types. Each is available as `Randomly.<Module>` or `scope.<Module>`.

## Math

Non-uniform distributions and a random sign.

| Method | Description |
|---|---|
| `Gaussian(mean = 0, deviation = 1)` | Normal (Gaussian) distribution. Values cluster around `mean`: about 68% lie within ±`deviation` |
| `Gaussian(mean, deviation, min, max)` | A Gaussian distribution limited to [min, max] (truncated normal). Values outside the range are regenerated, so the shape of the distribution inside it is preserved |
| `GaussianBlend(a, b, intensity = 0.1)` | A uniform point between a and b plus Gaussian noise with deviation `intensity` |
| `Exponential(lambda = 1)` | Exponential distribution with mean `1 / lambda`; `lambda > 0` |
| `Sign()` | +1 or −1 with equal probability |
| `Sign(chance)` | +1 with probability `chance`, otherwise −1 |

```csharp
float damage = Randomly.Math.Gaussian(100f, 15f);   // mostly 85–115
float height = Randomly.Math.Gaussian(175f, 10f, 150f, 200f); // never outside 150–200
float nextEventIn = Randomly.Math.Exponential(0.5f); // 2 s on average
```

`Gaussian(mean, deviation)` is not limited to a range, so values far from the mean are rare but possible. When you need limits, use `Gaussian(mean, deviation, min, max)`. If the range lies far in the "tail" of the distribution and no value lands in it within 64 attempts, the result is clamped to the nearest bound. `min > max` or `deviation < 0` throw an `ArgumentException`.

## Enum

| Method | Description |
|---|---|
| `Value<T>()` | A random value of enum `T` |
| `Values<T>(count, unique = true)` | A list of `count` values; with `unique`, without repeats |
| `Except<T>(params excluded)` | A random value other than the given ones |

```csharp
Direction dir = Randomly.Enum.Value<Direction>();
Direction other = Randomly.Enum.Except(Direction.North);
```

If the enum is empty or all values are excluded, an exception is thrown.

## DateTime

| Method | Description |
|---|---|
| `Date(min, max)` | A date and time between min and max |
| `DatePast(daysBack)` | A moment within the last `daysBack` days |
| `DateFuture(daysForward)` | A moment within the next `daysForward` days |
| `DateInYear(year)` | From January 1, 00:00 to the end of December 31 |
| `DateInMonth(year, month)` | From the 1st, 00:00 to the end of the last day of the month |
| `Weekday()` | A random `DayOfWeek` |
| `TimeOfDay()` | A `TimeSpan` with random hours, minutes and seconds |

`DatePast` and `DateFuture` count from the current time, so their results are not repeatable with a seed.

## Color

| Method | Description |
|---|---|
| `Get(tone = Any)` | A color of the given tone, alpha = 1 |
| `Get(min, max)` | Each channel (R, G, B, A) separately between the matching channels of `min` and `max` |
| `RGB(tone)` | A tuple `(r, g, b)` of bytes |
| `RGBA(tone)` | A tuple `(r, g, b, a)`; alpha is random |
| `Hex(tone, includeAlpha = false)` | A string `#RRGGBB` or `#RRGGBBAA` (random alpha) |

| Tone | Character |
|---|---|
| `Any` | Any color |
| `Warm` | Reds and oranges, saturated and light |
| `Cool` | Light blues and blues |
| `Neon` | Any hue, maximum saturation and brightness |
| `Pastel` | Any hue, low saturation, light |
| `Gray` | Shades of gray from black to white |

```csharp
Color c = Randomly.Color.Get(RandomlyColor.ColorTone.Pastel);
string hex = Randomly.Color.Hex(RandomlyColor.ColorTone.Neon);
```

## String

| Method | Description |
|---|---|
| `String(length, charset = Alphanumeric)` | A string of the given length from the characters of `charset` |
| `String(minLength, maxLength, charset)` | A string of random length; `minLength > 0` |
| `Password(length, includeSymbols = true, requireUppercase = true)` | A password; guarantees at least one symbol and/or uppercase letter (both when the length is ≥ 2) |
| `LoremSentence(wordCount = 8)` | A Lorem Ipsum sentence starting with a capital letter and ending with a period |
| `LoremParagraph(sentenceCount = 5, minWords = 6, maxWords = 12)` | A paragraph of sentences of random length |

Ready-made character sets are in the `Charsets` class: `Lowercase`, `Uppercase`, `Digits`, `Symbols`, `Alphanumeric`, `Password` (letters, digits and symbols). You can also pass your own string.

```csharp
string code = Randomly.String.String(6, Charsets.Uppercase + Charsets.Digits);
```

> The generator is not cryptographic. For real passwords, tokens and keys use `System.Security.Cryptography`.

## Name

| Method | Description |
|---|---|
| `FirstName()`, `FirstName(male)` | A first name; without an argument the sex is random |
| `LastName()` | A last name |
| `FullName()`, `FullName(male)` | A first and last name |
| `Nickname()` | A game nickname, e.g. `SilentFox42`, `Brave_Dragon`, `Max.Ninja1999` |

The name set includes English and Ukrainian variants. Generated names and nicknames are not guaranteed to be unique.
