let station: { context: AudioContext; volume: GainNode } | undefined

export async function tuneRadio(enabled: boolean, level: number) {
  if (enabled && !station) {
    const context = new AudioContext()
    const volume = context.createGain()
    volume.gain.value = 0
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 360
    filter.Q.value = 0.5
    filter.connect(volume).connect(context.destination)

    const chords = [55, 82.41, 110, 130.81, 164.81]
    chords.forEach((frequency, i) => {
      const tone = context.createOscillator()
      tone.type = i < 2 ? 'sine' : 'triangle'
      tone.frequency.value = frequency
      tone.detune.value = i % 2 ? 3 : -3
      const envelope = context.createGain()
      envelope.gain.value = 0.05 / (i + 1)
      const sway = context.createOscillator()
      const depth = context.createGain()
      sway.frequency.value = 0.09 + i * 0.055
      depth.gain.value = 0.038 / (i + 1)
      sway.connect(depth).connect(envelope.gain)
      tone.connect(envelope).connect(filter)
      tone.start()
      sway.start()
    })
    station = { context, volume }
  }
  if (!station) return
  if (enabled && station.context.state !== 'running') await station.context.resume()
  station.volume.gain.setTargetAtTime(enabled ? level / 100 : 0, station.context.currentTime, 0.13)
}
