/**
@author: Bart Meyers https://github.com/bart-meyers
@date: 30 Nov 2026
*/


/*
Linear progression through the values in a pattern, with set points at different time points

Optional parameters:
- cycles: spreads the automation across the given cycles, if not specified the total time spanned in the progression pattern will be used
- exponential: exponential progression instead of linear

example: .gain(automate([[0, 1], [4, .2], [8, 1]]))
   will linearly progress during four cycles from 1 to .2, and the following four cycles back to 1
   same as: .gain(stepcat([4, isaw.range(.2,1)], [4, saw.range(.2,1)]).slow(8))
example: .gain(automate([1, .2, 1], {cycles: 8}))
   has same behavior as example above
example: .lpf(automate([2000, 20000, 2000], {exponential: true, cycles: 8}))
   exponential curve, suitable for making progress smoother with e.g., lpf
   same as: .lpf(stepcat([4, saw.rangex(2000,20000)], [4, isaw.rangex(2000,20000)]).slow(8))
*/
function automate(pattern=[[0, 1]], {cycles=null, exponential=false} = {}) {
  if (pattern.every(item => typeof item === 'number')) {
    // if pattern is a raw list, the durations will be equally spread across the pattern
    let weighted_pattern = []
    let timestamp = 0 // first item will have timestamp 0 (i.e., the value at the start)
    let step_size = 1 // following items will have duration 1
    if (cycles !== null) {
      // equal steps for duration of 0..cycles
      step_size = cycles / (pattern.length - 1)
    }
    for (let value of pattern) {
      weighted_pattern.push([timestamp, value])
      timestamp += step_size
    }
    return automate(weighted_pattern, {cycles, exponential})
  }
  // continue here with the actual algo
  let progression = []
  let prev_value = null
  let total_duration = cycles
  if (cycles === null) {
    // total_duration = Math.max(1, pattern.reduce((partialSum, a) => partialSum + a[0], 0)) // sum of all time spans; but at least 1 ------ we do not use this
    total_duration = pattern[pattern.length-1][0]
  }
  console.log(total_duration)
  let range_function = rangex ? exponential : range
  if (pattern.length == 0) {
    progression = [1]
  } else if (pattern.length == 1) {
    progression = pattern
  } else {
    let prev_duration = 0
    for (let pattern_item of pattern) {
      let duration = pattern_item[0] - prev_duration
      prev_duration = duration
      let value = pattern_item[1]
      if (prev_value !== null) {
        let progression_item = null
        if (prev_value <= value) {
          if (exponential)
            progression_item = saw.rangex(prev_value, value)
          else
            progression_item = saw.range(prev_value, value)
          console.log(1, prev_value, value, duration)
        } else {
          if (exponential)
            progression_item = isaw.rangex(value, prev_value)
          else
            progression_item = isaw.range(value, prev_value)
          console.log(-1, prev_value, value, duration)
        }
        progression.push([duration, progression_item])
      }
      prev_value = value
    }
  }
  console.log(progression.length)
  return stepcat(...progression).slow(total_duration)
}
