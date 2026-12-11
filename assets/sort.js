(function () {
  var menu = [['ppd', 'descending', 'Most protein per $1'], ['price', 'ascending', 'Lowest price'],
              ['protein', 'descending', 'Most protein'], ['sugar', 'ascending', 'Least sugar']];
  document.querySelectorAll('table.sortable').forEach(function (table) {
    var body = table.tBodies[0];
    var heads = Array.prototype.slice.call(table.tHead.rows[0].cells);
    var original = Array.prototype.slice.call(body.rows);
    var select;

    function sortBy(key, dir) {
      var th = heads.filter(function (h) { return h.dataset.key === key; })[0];
      var col = th.cellIndex, text = th.dataset.sort === 'text';
      var sign = dir === 'ascending' ? 1 : -1;
      original.slice().sort(function (a, b) {
        var x = a.cells[col].getAttribute('data-v'), y = b.cells[col].getAttribute('data-v');
        if (x === null || y === null) {            /* "not verified" always goes last */
          return (x === null) - (y === null) || original.indexOf(a) - original.indexOf(b);
        }
        var d = text ? x.localeCompare(y) : Number(x) - Number(y);
        return d * sign || original.indexOf(a) - original.indexOf(b);
      }).forEach(function (row) { body.appendChild(row); });
      heads.forEach(function (h) { h.removeAttribute('aria-sort'); });
      th.setAttribute('aria-sort', dir);
      if (select) {
        select.selectedIndex = -1;
        menu.forEach(function (m, i) { if (m[0] === key && m[1] === dir) select.selectedIndex = i; });
      }
    }

    heads.forEach(function (th) {
      if (!th.dataset.sort) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = th.textContent;
      th.textContent = '';
      th.appendChild(button);
      button.addEventListener('click', function () {
        var first = th.dataset.sort === 'desc' ? 'descending' : 'ascending';
        var current = th.getAttribute('aria-sort');
        var next = current ? (current === 'ascending' ? 'descending' : 'ascending') : first;
        sortBy(th.dataset.key, next);
      });
    });

    var label = document.createElement('label');
    label.className = 'sortby sans';
    label.textContent = 'Sort by';
    select = document.createElement('select');
    menu.forEach(function (m) { select.add(new Option(m[2], m[0] + ' ' + m[1])); });
    select.addEventListener('change', function () {
      var v = select.value.split(' ');
      sortBy(v[0], v[1]);
    });
    label.appendChild(select);
    var wrap = table.closest('.tablewrap');
    wrap.parentNode.insertBefore(label, wrap);
  });
}());
