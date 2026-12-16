/* Pirx — lekki silnik stron (zamiennik środowiska Claude Design).
   Renderuje szablon z <template id="pirx-tpl"> danymi z klasy Component. */
(function () {
  'use strict';

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state) : patch;
    this.state = Object.assign({}, this.state, next);
    if (this.__render) this.__render();
  };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;

  function lookup(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function fill(str, scope) {
    return str.replace(HOLE, function (_, p) {
      var v = lookup(scope, p);
      return v == null ? '' : String(v);
    });
  }

  function wholeHole(str) {
    var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str);
    return m ? m[1] : null;
  }

  var EVENTS = { 'data-on-click': 'click', 'data-on-change': 'change', 'data-on-input': 'input' };

  function processChildren(srcParent, dstParent, scope) {
    var kids = srcParent.content ? srcParent.content.childNodes : srcParent.childNodes;
    for (var i = 0; i < kids.length; i++) processNode(kids[i], dstParent, scope);
  }

  function processNode(node, dst, scope) {
    var doc = dst.ownerDocument;
    if (node.nodeType === 3) {
      dst.appendChild(doc.createTextNode(fill(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'template' && node.hasAttribute('data-for')) {
      var list = lookup(scope, wholeHole(node.getAttribute('data-for')) || node.getAttribute('data-for')) || [];
      var as = node.getAttribute('data-as') || 'item';
      for (var k = 0; k < list.length; k++) {
        var s = Object.create(scope);
        s[as] = list[k];
        processChildren(node, dst, s);
      }
      return;
    }
    if (tag === 'template' && node.hasAttribute('data-if')) {
      var cond = lookup(scope, wholeHole(node.getAttribute('data-if')) || node.getAttribute('data-if'));
      if (cond) processChildren(node, dst, scope);
      return;
    }
    var el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? doc.createElementNS(node.namespaceURI, node.localName)
      : doc.createElement(tag);
    var attrs = node.attributes;
    var defaultValue = null;
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a].name, val = attrs[a].value;
      if (EVENTS[name]) {
        var fn = lookup(scope, wholeHole(val) || '');
        if (typeof fn === 'function') (function (f, ev) {
          el.addEventListener(ev, function (e) { f(e); });
        })(fn, EVENTS[name]);
        continue;
      }
      if (name === 'data-default-value') { defaultValue = fill(val, scope); continue; }
      var filled = fill(val, scope);
      try {
        if (attrs[a].namespaceURI) el.setAttributeNS(attrs[a].namespaceURI, name, filled);
        else el.setAttribute(name, filled);
      } catch (err) { /* nieprawidłowa nazwa atrybutu — pomijamy */ }
    }
    if (tag === 'svg' || node.namespaceURI === 'http://www.w3.org/2000/svg') {
      for (var c = 0; c < node.childNodes.length; c++) processNode(node.childNodes[c], el, scope);
    } else {
      processChildren(node, el, scope);
    }
    if (defaultValue !== null) { el.value = defaultValue; el.textContent = defaultValue; }
    dst.appendChild(el);
  }

  function boot() {
    var tpl = document.getElementById('pirx-tpl');
    var root = document.getElementById('pirx-root');
    var logicEl = document.getElementById('pirx-logic');
    var props = {};
    try {
      var defs = JSON.parse(logicEl.getAttribute('data-props') || '{}');
      Object.keys(defs).forEach(function (k) {
        if (k.charAt(0) !== '$' && defs[k] && 'default' in defs[k]) props[k] = defs[k].default;
      });
    } catch (e) {}
    var Component = (new Function('DCLogic', logicEl.textContent + '\n;return Component;'))(DCLogic);
    var inst = new Component(props);
    if (!inst.state) inst.state = {};

    function snapshotFields() {
      var saved = {};
      root.querySelectorAll('input[id], textarea[id], select[id]').forEach(function (f) {
        saved[f.id] = f.type === 'checkbox' ? f.checked : f.value;
      });
      return saved;
    }
    function restoreFields(saved) {
      Object.keys(saved).forEach(function (id) {
        var f = document.getElementById(id);
        if (!f) return;
        if (f.type === 'checkbox') f.checked = saved[id]; else f.value = saved[id];
      });
    }
    var first = true;
    inst.__render = function () {
      var saved = first ? {} : snapshotFields();
      var vals = inst.renderVals ? inst.renderVals() : {};
      var frag = document.createDocumentFragment();
      processChildren(tpl, frag, vals);
      root.innerHTML = '';
      root.appendChild(frag);
      if (!first) restoreFields(saved);
      if (first && location.hash) {
        var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (t) setTimeout(function () { t.scrollIntoView(); }, 0);
      }
      first = false;
    };
    inst.__render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
