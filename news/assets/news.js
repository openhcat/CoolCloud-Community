(function () {
  var group = document.querySelector('[data-filter-group]');
  if (group) {
    var items = document.querySelectorAll('#update-list [data-type]');
    group.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-filter]');
      if (!chip) return;
      var want = chip.getAttribute('data-filter');
      group.querySelectorAll('[data-filter]').forEach(function (node) {
        node.classList.toggle('on', node === chip);
      });
      items.forEach(function (item) {
        item.hidden = want !== 'all' && item.getAttribute('data-type') !== want;
      });
    });
  }

  var table = document.getElementById('app-table');
  if (!table) return;
  var search = document.getElementById('app-search');
  var category = document.getElementById('app-category');
  var wave = document.getElementById('app-wave');
  var count = document.getElementById('app-count');
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));

  function apply() {
    var needle = (search.value || '').trim().toLowerCase();
    var cat = category.value;
    var wantWave = wave.value;
    var shown = 0;
    rows.forEach(function (row) {
      var ok = true;
      if (needle && (row.getAttribute('data-search') || '').indexOf(needle) === -1) ok = false;
      if (cat !== 'all' && row.getAttribute('data-category') !== cat) ok = false;
      if (wantWave !== 'all' && row.getAttribute('data-wave') !== wantWave) ok = false;
      row.hidden = !ok;
      if (ok) shown += 1;
    });
    count.textContent = shown + ' of ' + rows.length + ' apps';
  }

  [search, category, wave].forEach(function (node) {
    node.addEventListener('input', apply);
    node.addEventListener('change', apply);
  });
  apply();
})();
