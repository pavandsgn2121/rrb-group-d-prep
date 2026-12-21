// Only runtime assets belong in the public directory.
const fs = require('node:fs')
const path = require('node:path')
const archive = require('./catalog.json')
const files = ['index.html', 'train.svg']
for (const [id, entry] of Object.entries(archive)) {
  if (!/^20\d\d-\d\d-\d\d-\d$/.test(id)) throw Error('Invalid paper ID')
  files.push('mock-data/' + id + '.js')
  if (entry.kind !== 'sheet') files.push('mock-data/' + id + '.pdf')
  if (entry.inline) files.push('mock-data/solutions/' + id + '.js')
}
for (const file of files) {
  const dest = path.join('dist', file)
  if (!fs.statSync(file).size) throw Error('Empty file ' + file)
  fs.mkdirSync(path.dirname(dest), {recursive: true})
  fs.copyFileSync(file, dest, fs.constants.COPYFILE_FICLONE)
}
console.log('Prepared', files.length, 'web assets including', Object.keys(archive).length, 'papers')
