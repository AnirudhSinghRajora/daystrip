Pod::Spec.new do |s|
  s.name = 'DaystripSounds'
  s.version = '1.0.0'
  s.summary = 'Interface sounds for Daystrip'
  s.author = 'Daystrip contributors'
  s.homepage = 'https://docs.expo.dev/modules/'
  s.platforms = { :ios => '16.4' }
  s.source = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
  s.resource_bundles = { 'DaystripSounds' => ['*.wav'] }
end
