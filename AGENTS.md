# UI Agent Guide — AdminLTE 4 on ASP.NET Core MVC (.NET 10)

Read this file before creating or changing any view, partial, layout, view component, CSS or
client-side script. It describes how UI is built in this application.

## 1. Stack (do not deviate)

| Concern | Use | Do NOT use |
|---|---|---|
| Server UI | ASP.NET Core MVC Razor views (`.cshtml`), partials, view components, tag helpers | Blazor, React, inline HTML strings in C# |
| CSS framework | **Bootstrap 5.3** + **AdminLTE 4** | Bootstrap 3/4 classes, Tailwind, AdminLTE 2 classes |
| AdminLTE JS | `adminlte.js` (vanilla, data-attribute driven) | AdminLTE 2 jQuery plugins (`$.AdminLTE`, `.boxWidget()`, `data-widget`) |
| Icons | **Bootstrap Icons** (`<i class="bi bi-...">`) | Font Awesome, Glyphicons, Ionicons |
| Dark mode | `data-bs-theme="light|dark"` | `skin-*` classes, `.dark-mode` |
| jQuery | Only for ASP.NET client validation (`jquery.validate` + unobtrusive) | Any new UI behaviour written in jQuery |

<!-- TODO: adjust the paths below to where the packages actually live in wwwroot (LibMan/npm). -->
Static asset locations:

- `~/lib/admin-lte/dist/css/adminlte.min.css`
- `~/lib/admin-lte/dist/js/adminlte.min.js`
- `~/lib/bootstrap/dist/js/bootstrap.bundle.min.js` (includes Popper)
- `~/lib/bootstrap-icons/font/bootstrap-icons.min.css`
- `~/lib/overlayscrollbars/...` (optional, for the sidebar scrollbar)
- Our own styles: `~/css/site.css` (loaded **after** adminlte.css)

## 2. Project design rules (from the Product Owner design)

<!-- TODO: fill these in from the new design. The agent must follow them over AdminLTE defaults. -->

- **Primary colour:** `#______` → set via `--bs-primary` / `--bs-primary-rgb` in `site.css` (see §8)
- **Secondary / accent colours:** `______`
- **Semantic colours:** success = `____`, warning = `____`, danger = `____`, info = `____`
- **Font:** `______` (default AdminLTE font is Source Sans 3)
- **Border radius:** `______` (cards, buttons, inputs)
- **Sidebar:** dark / light, colour `______`; collapsed to icons on desktop? yes / no (`sidebar-mini`)
- **Header:** colour `______`, sticky? yes / no (`fixed-header`)
- **Card style:** plain / outlined with coloured top border (`card-outline`) / shadow
- **Density:** default / compact (`table-sm`, `btn-sm`, `form-control-sm`)
- **Page header:** title + breadcrumb on every page? yes / no
- **Primary actions** go top-right of the card header (`card-tools`) or bottom (`card-footer`)?
- **Dark mode:** supported / light only

Colour meaning (keep consistent):

- `primary`: main actions, active navigation
- `secondary`: cancel/back, neutral actions
- `success`: saved, completed, positive status
- `warning`: pending, needs attention
- `danger`: delete, errors, destructive actions (always confirm)
- `info`: informational notes

## 3. Layout skeleton

All pages use `Views/Shared/_Layout.cshtml`. Never copy the layout into a view. Pages that
are not in the app shell (login, error) use `_LayoutAuth.cshtml`.

```cshtml
<!DOCTYPE html>
<html lang="en" data-bs-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>@ViewData["Title"] | MyApp</title>
  <link rel="stylesheet" href="~/lib/bootstrap-icons/font/bootstrap-icons.min.css" />
  <link rel="stylesheet" href="~/lib/admin-lte/dist/css/adminlte.min.css" asp-append-version="true" />
  <link rel="stylesheet" href="~/css/site.css" asp-append-version="true" />
  @await RenderSectionAsync("Styles", required: false)
</head>
<body class="layout-fixed sidebar-expand-lg bg-body-tertiary">
  <div class="app-wrapper">
    <partial name="_Header" />
    <partial name="_Sidebar" />

    <main class="app-main">
      <div class="app-content-header">
        <div class="container-fluid">
          <div class="row">
            <div class="col-sm-6">
              <h1 class="mb-0 fs-3">@ViewData["Title"]</h1>
            </div>
            <div class="col-sm-6">
              @await RenderSectionAsync("Breadcrumb", required: false)
            </div>
          </div>
        </div>
      </div>

      <div class="app-content">
        <div class="container-fluid">
          @RenderBody()
        </div>
      </div>
    </main>

    <partial name="_Footer" />
  </div>

  <script src="~/lib/bootstrap/dist/js/bootstrap.bundle.min.js"></script>
  <script src="~/lib/admin-lte/dist/js/adminlte.min.js" asp-append-version="true"></script>
  <script src="~/js/site.js" asp-append-version="true"></script>
  @await RenderSectionAsync("Scripts", required: false)
</body>
</html>
```

Body class options (put them on `<body>` in the layout only):

- `layout-fixed`: fixed sidebar (default)
- `fixed-header`, `fixed-footer`: sticky header/footer
- `sidebar-expand-lg`: breakpoint where the sidebar stops being an overlay
- `sidebar-mini`: sidebar collapses to icons instead of hiding
- `sidebar-collapse`: start collapsed
- Auth pages: `login-page bg-body-secondary` / `register-page bg-body-secondary`

### A view

```cshtml
@model OrderListViewModel
@{
    ViewData["Title"] = "Orders";
}

@section Breadcrumb {
  <nav aria-label="breadcrumb">
    <ol class="breadcrumb float-sm-end">
      <li class="breadcrumb-item"><a asp-controller="Home" asp-action="Index">Home</a></li>
      <li class="breadcrumb-item active" aria-current="page">Orders</li>
    </ol>
  </nav>
}

<div class="row">
  <div class="col-12">
    <!-- cards go here -->
  </div>
</div>

@section Scripts {
  <partial name="_ValidationScriptsPartial" />
}
```

## 4. Header (`Views/Shared/_Header.cshtml`)

```cshtml
<nav class="app-header navbar navbar-expand bg-body">
  <div class="container-fluid">
    <ul class="navbar-nav">
      <li class="nav-item">
        <a class="nav-link" data-lte-toggle="sidebar" href="#" role="button" aria-label="Toggle sidebar">
          <i class="bi bi-list"></i>
        </a>
      </li>
    </ul>

    <ul class="navbar-nav ms-auto">
      <li class="nav-item dropdown">
        <a class="nav-link" data-bs-toggle="dropdown" href="#" aria-label="Notifications">
          <i class="bi bi-bell-fill"></i>
          <span class="navbar-badge badge text-bg-warning">3</span>
        </a>
        <div class="dropdown-menu dropdown-menu-lg dropdown-menu-end">
          <span class="dropdown-item dropdown-header">3 Notifications</span>
          <div class="dropdown-divider"></div>
          <a href="#" class="dropdown-item"><i class="bi bi-envelope me-2"></i> New message</a>
        </div>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" data-lte-toggle="fullscreen" aria-label="Toggle fullscreen">
          <i data-lte-icon="maximize" class="bi bi-arrows-fullscreen"></i>
          <i data-lte-icon="minimize" class="bi bi-fullscreen-exit" style="display: none"></i>
        </a>
      </li>
      <li class="nav-item dropdown">
        <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown">
          <span class="d-none d-md-inline">@User.Identity?.Name</span>
        </a>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" asp-controller="Account" asp-action="Profile">Profile</a></li>
          <li><hr class="dropdown-divider" /></li>
          <li>
            <form asp-controller="Account" asp-action="Logout" method="post">
              <button type="submit" class="dropdown-item">Sign out</button>
            </form>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</nav>
```

## 5. Sidebar (`Views/Shared/_Sidebar.cshtml`)

```cshtml
@{
    var controller = ViewContext.RouteData.Values["controller"]?.ToString();
    var action = ViewContext.RouteData.Values["action"]?.ToString();
    string Active(string c, string? a = null) =>
        controller == c && (a == null || action == a) ? "active" : "";
    string Open(params string[] cs) => cs.Contains(controller) ? "menu-open" : "";
}
<aside class="app-sidebar bg-body-secondary shadow" data-bs-theme="dark">
  <div class="sidebar-brand">
    <a asp-controller="Home" asp-action="Index" class="brand-link">
      <img src="~/img/logo.png" alt="MyApp logo" class="brand-image opacity-75 shadow" />
      <span class="brand-text fw-light">MyApp</span>
    </a>
  </div>

  <div class="sidebar-wrapper">
    <nav class="mt-2" aria-label="Main navigation">
      <ul class="nav sidebar-menu flex-column" data-lte-toggle="treeview" data-accordion="false" id="navigation">

        <li class="nav-item">
          <a asp-controller="Home" asp-action="Index" class="nav-link @Active("Home")">
            <i class="nav-icon bi bi-speedometer"></i>
            <p>Dashboard</p>
          </a>
        </li>

        <li class="nav-header">SALES</li>

        <li class="nav-item @Open("Orders", "Invoices")">
          <a href="#" class="nav-link @(Open("Orders", "Invoices") != "" ? "active" : "")">
            <i class="nav-icon bi bi-cart"></i>
            <p>
              Sales
              <i class="nav-arrow bi bi-chevron-right"></i>
            </p>
          </a>
          <ul class="nav nav-treeview">
            <li class="nav-item">
              <a asp-controller="Orders" asp-action="Index" class="nav-link @Active("Orders")">
                <i class="nav-icon bi bi-circle"></i>
                <p>Orders</p>
              </a>
            </li>
            <li class="nav-item">
              <a asp-controller="Invoices" asp-action="Index" class="nav-link @Active("Invoices")">
                <i class="nav-icon bi bi-circle"></i>
                <p>Invoices</p>
              </a>
            </li>
          </ul>
        </li>

      </ul>
    </nav>
  </div>
</aside>
```

Rules:

- The menu text is always wrapped in `<p>`; icons use `nav-icon`; submenu arrows use `nav-arrow bi bi-chevron-right`.
- `data-lte-toggle="treeview"` goes on the **top `<ul>`**, not on each item.
- An open parent gets `menu-open` on the `<li>` and `active` on its link.
- Optional menu filter: `<input type="search" class="form-control form-control-sm" data-lte-toggle="sidebar-search" data-lte-target="#navigation">` inside `<div class="sidebar-search" role="search">`, above `.sidebar-wrapper`.
- Menus that depend on roles: wrap items in `@if (User.IsInRole("Admin")) { ... }`.

## 6. Footer (`Views/Shared/_Footer.cshtml`)

```cshtml
<footer class="app-footer">
  <div class="float-end d-none d-sm-inline">Version 1.0</div>
  <strong>&copy; @DateTime.Now.Year MyCompany.</strong> All rights reserved.
</footer>
```

## 7. Component cookbook

Use these snippets exactly. When a component is used on more than one page, make it a
**partial with a model** (`Views/Shared/Components/_SmallBox.cshtml`) or a **ViewComponent**
when it needs data access. Do not copy the markup between pages.

### Card (the basic container; replaces AdminLTE 2 "box")

```cshtml
<div class="card card-primary card-outline mb-4">
  <div class="card-header">
    <h3 class="card-title">Recent orders</h3>
    <div class="card-tools">
      <a asp-action="Create" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg"></i> New</a>
      <button type="button" class="btn btn-tool" data-lte-toggle="card-collapse" aria-label="Collapse">
        <i data-lte-icon="expand" class="bi bi-plus-lg"></i>
        <i data-lte-icon="collapse" class="bi bi-dash-lg"></i>
      </button>
      <button type="button" class="btn btn-tool" data-lte-toggle="card-maximize" aria-label="Maximize">
        <i data-lte-icon="maximize" class="bi bi-fullscreen"></i>
        <i data-lte-icon="minimize" class="bi bi-fullscreen-exit"></i>
      </button>
      <button type="button" class="btn btn-tool" data-lte-toggle="card-remove" aria-label="Remove">
        <i class="bi bi-x-lg"></i>
      </button>
    </div>
  </div>
  <div class="card-body">...</div>
  <div class="card-footer">...</div>
</div>
```

- Variants: `card` (plain), `card card-{color}` (coloured header), `card card-{color} card-outline`
  (coloured top border), `card text-bg-{color}` (solid colour).
- Start collapsed: add `collapsed-card` to `.card`.
- Tables inside a card: `<div class="card-body p-0"><table class="table ...">`.

### Small box (KPI tile)

```cshtml
<div class="col-lg-3 col-6">
  <div class="small-box text-bg-primary">
    <div class="inner">
      <h3>@Model.NewOrders</h3>
      <p>New orders</p>
    </div>
    <i class="small-box-icon bi bi-cart-fill" aria-hidden="true"></i>
    <a asp-controller="Orders" asp-action="Index"
       class="small-box-footer link-light link-underline-opacity-0 link-underline-opacity-50-hover">
      More info <i class="bi bi-link-45deg"></i>
    </a>
  </div>
</div>
```

For `text-bg-warning` boxes use `link-dark` in the footer link instead of `link-light`.

### Info box

```cshtml
<div class="col-12 col-sm-6 col-md-3">
  <div class="info-box">
    <span class="info-box-icon text-bg-primary shadow-sm"><i class="bi bi-gear-fill"></i></span>
    <div class="info-box-content">
      <span class="info-box-text">CPU traffic</span>
      <span class="info-box-number">10 <small>%</small></span>
    </div>
  </div>
</div>
```

### Callout

```cshtml
<div class="callout callout-info">
  <h5>Note</h5>
  <p class="mb-0">Text…</p>
</div>
```

### Alert (TempData messages, rendered in the layout above `@RenderBody()`)

```cshtml
@if (TempData["Success"] is string msg)
{
  <div class="alert alert-success alert-dismissible fade show" role="alert">
    <i class="bi bi-check-circle-fill me-2"></i>@msg
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>
}
```

### Table

```cshtml
<div class="card mb-4">
  <div class="card-header"><h3 class="card-title">Orders</h3></div>
  <div class="card-body p-0">
    <div class="table-responsive">
      <table class="table table-striped table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>@Html.DisplayNameFor(m => m.Items[0].Number)</th>
            <th>Status</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          @foreach (var o in Model.Items)
          {
            <tr>
              <td>@o.Number</td>
              <td><span class="badge text-bg-@(o.IsPaid ? "success" : "warning")">@o.Status</span></td>
              <td class="text-end">
                <a asp-action="Edit" asp-route-id="@o.Id" class="btn btn-sm btn-outline-primary" aria-label="Edit">
                  <i class="bi bi-pencil"></i>
                </a>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </div>
  <div class="card-footer clearfix">
    <!-- pagination: ul.pagination.pagination-sm.m-0.float-end -->
  </div>
</div>
```

Show an empty state when there are no rows. Never render an empty table.

### Form (tag helpers + Bootstrap 5)

```cshtml
<form asp-action="Edit" method="post" class="needs-validation" novalidate>
  <div class="card card-primary card-outline mb-4">
    <div class="card-header"><h3 class="card-title">Customer</h3></div>
    <div class="card-body">
      <div asp-validation-summary="ModelOnly" class="alert alert-danger" role="alert"></div>
      <input type="hidden" asp-for="Id" />

      <div class="row g-3">
        <div class="col-md-6">
          <label asp-for="Name" class="form-label"></label>
          <input asp-for="Name" class="form-control" />
          <span asp-validation-for="Name" class="invalid-feedback"></span>
        </div>
        <div class="col-md-6">
          <label asp-for="CountryId" class="form-label"></label>
          <select asp-for="CountryId" asp-items="Model.Countries" class="form-select">
            <option value="">Select…</option>
          </select>
          <span asp-validation-for="CountryId" class="invalid-feedback"></span>
        </div>
        <div class="col-12">
          <div class="form-check form-switch">
            <input asp-for="IsActive" class="form-check-input" role="switch" />
            <label asp-for="IsActive" class="form-check-label"></label>
          </div>
        </div>
      </div>
    </div>
    <div class="card-footer d-flex justify-content-end gap-2">
      <a asp-action="Index" class="btn btn-secondary">Cancel</a>
      <button type="submit" class="btn btn-primary"><i class="bi bi-save me-1"></i> Save</button>
    </div>
  </div>
</form>
```

**Validation mapping (important):** ASP.NET adds `input-validation-error` / `field-validation-error`,
but Bootstrap 5 styles `is-invalid` / `invalid-feedback`. The rules below in `site.css` bridge them.
When generating forms, keep `class="invalid-feedback"` on `asp-validation-for` spans and do not add custom error styling.

```css
/* site.css */
.input-validation-error { border-color: var(--bs-form-invalid-border-color); }
.field-validation-error { display: block; }
```

### Modal (confirm delete)

```cshtml
<div class="modal fade" id="deleteModal" tabindex="-1" aria-labelledby="deleteModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <form class="modal-content" asp-action="Delete" method="post">
      <div class="modal-header">
        <h5 class="modal-title" id="deleteModalLabel">Delete item</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">Are you sure? This cannot be undone.</div>
      <div class="modal-footer">
        <input type="hidden" name="id" id="deleteId" />
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="submit" class="btn btn-danger">Delete</button>
      </div>
    </form>
  </div>
</div>
```

POST forms automatically include the antiforgery token. Never delete with a GET link.

### Other components

| Need | Use |
|---|---|
| Tabs | Bootstrap `nav nav-tabs` + `tab-content` (inside `card-header` use `card-header-tabs`) |
| Status label | `<span class="badge text-bg-success">` |
| Progress | `<div class="progress" role="progressbar"><div class="progress-bar text-bg-primary" style="width: 40%"></div></div>` |
| Toast | Bootstrap toast in a `.toast-container position-fixed top-0 end-0 p-3` |
| Side panel | Bootstrap `offcanvas offcanvas-end` (AdminLTE 2 `control-sidebar` no longer exists) |
| Chat widget | `.direct-chat` card with `data-lte-toggle="chat-pane"` for the contacts pane |
| Timeline | `.timeline` (see AdminLTE `UI/timeline` demo) |
| Charts | Chart.js 4 (`<canvas>` inside `.card-body`) |
| Data grid | Tabulator (sorting/paging) or server-side paging with a plain table |
| Select with search | Tom Select |
| Date picker | Flatpickr, or native `<input type="date">` via `asp-for` |
| Dialogs | SweetAlert2 or a Bootstrap modal |

## 8. Theming

All theme changes go in `wwwroot/css/site.css`. Do not edit AdminLTE's files in `wwwroot/lib`.

```css
:root,
[data-bs-theme="light"] {
  --bs-primary: #0d6efd;        /* TODO: PO primary colour */
  --bs-primary-rgb: 13, 110, 253;
  --bs-body-bg: #f4f6f9;
  --bs-border-radius: .375rem;
  /* --bs-body-font-family: "Inter", system-ui, sans-serif; */
}
[data-bs-theme="dark"] {
  --bs-primary: #4dabf7;
}
```

- Use colour utilities that adapt to the theme: `bg-body`, `bg-body-secondary`, `bg-body-tertiary`,
  `text-body`, `text-body-secondary`, `border`. Do not hard-code `#fff`, `#333`, and so on.
- Sidebar colour: `bg-body-secondary` + `data-bs-theme="dark"` for a dark sidebar, or `text-bg-{color}`.
- Extra named colours (`navy`, `teal`, `indigo`, `sky`, `pink`…) need `adminlte-colors.css`
  loaded after `adminlte.css`; then `text-bg-teal`, `card-teal`, `callout-teal` work.
- `<html data-lte-primary="teal">` recolours all `primary` buttons/badges to that palette colour.

## 9. AdminLTE 2 → 4 conversion table

Old views may still contain AdminLTE 2 / Bootstrap 3 markup. When you edit such a view,
convert **the whole view** with this table. Never mix old and new classes.

| AdminLTE 2 / Bootstrap 3 | AdminLTE 4 / Bootstrap 5 |
|---|---|
| `.wrapper` | `.app-wrapper` |
| `.main-header` + `.logo` + `.navbar navbar-static-top` | `nav.app-header.navbar.navbar-expand.bg-body` (logo moves to `.sidebar-brand`) |
| `a.sidebar-toggle[data-toggle="push-menu"]` | `a.nav-link[data-lte-toggle="sidebar"]` with `bi bi-list` |
| `.main-sidebar > .sidebar` | `aside.app-sidebar > .sidebar-wrapper > nav` |
| `.user-panel` in sidebar | removed: put user info in the header dropdown |
| `ul.sidebar-menu[data-widget="tree"]` | `ul.nav.sidebar-menu.flex-column[data-lte-toggle="treeview"]` |
| `li.header` | `li.nav-header` |
| `li.treeview` / `ul.treeview-menu` | `li.nav-item` / `ul.nav.nav-treeview` |
| `<a><i class="fa fa-x"></i> <span>Text</span>` | `<a class="nav-link"><i class="nav-icon bi bi-x"></i><p>Text</p></a>` |
| `.pull-right-container > i.fa-angle-left` | `<i class="nav-arrow bi bi-chevron-right">` inside the `<p>` |
| `li.active` / `.menu-open` | `a.nav-link.active` / `li.nav-item.menu-open` |
| `.content-wrapper` | `main.app-main` |
| `section.content-header` (`h1` + `ol.breadcrumb`) | `.app-content-header > .container-fluid > .row` (see §3) |
| `section.content` | `.app-content > .container-fluid` |
| `.main-footer` | `footer.app-footer` |
| `.control-sidebar` | Bootstrap `offcanvas` |
| `skin-blue` etc. on body | `data-bs-theme` on sidebar/html + CSS variables (§8) |
| `.box` | `.card` |
| `.box-primary` | `.card.card-primary.card-outline` |
| `.box-solid.box-primary` | `.card.card-primary` (coloured header) |
| `.box-header.with-border` | `.card-header` |
| `.box-title` | `.card-title` |
| `.box-tools.pull-right` | `.card-tools` |
| `.btn.btn-box-tool` | `.btn.btn-tool` |
| `[data-widget="collapse"]` | `[data-lte-toggle="card-collapse"]` + `data-lte-icon="expand/collapse"` icons |
| `[data-widget="remove"]` | `[data-lte-toggle="card-remove"]` |
| `.collapsed-box` | `.collapsed-card` |
| `.box-body` / `.box-footer` | `.card-body` / `.card-footer` |
| `.box-body.no-padding` | `.card-body.p-0` |
| `.overlay > .fa-refresh.fa-spin` | `<div class="overlay"><div class="spinner-border"></div></div>` |
| `.small-box.bg-aqua` + `.icon > i` | `.small-box.text-bg-info` + `i.small-box-icon` |
| `.info-box-icon.bg-red` | `.info-box-icon.text-bg-danger` |
| `bg-aqua / bg-green / bg-yellow / bg-red / bg-light-blue` | `text-bg-info / success / warning / danger / primary` |
| `.label.label-success` | `.badge.text-bg-success` |
| `.callout.callout-info` | unchanged |
| `.panel` / `.panel-heading` / `.panel-body` | `.card` / `.card-header` / `.card-body` |
| `.well` | `.card.card-body` or `.p-3.bg-body-tertiary.rounded` |
| `.col-xs-*` | `.col-*` |
| `.col-*-offset-*` | `.offset-*-*` |
| `.pull-right` / `.pull-left` | `.float-end` / `.float-start` |
| `.text-right` / `.text-left` | `.text-end` / `.text-start` |
| `.hidden-xs` | `.d-none.d-sm-block` |
| `.visible-xs` | `.d-block.d-sm-none` |
| `.hidden` / `.sr-only` | `.d-none` / `.visually-hidden` |
| `.img-responsive` / `.img-circle` | `.img-fluid` / `.rounded-circle` |
| `.form-group` | `.mb-3` |
| `.control-label` | `.form-label` |
| `.form-horizontal` | grid: `.row.mb-3 > label.col-sm-2.col-form-label + .col-sm-10` |
| `.help-block` | `.form-text` (hint) or `.invalid-feedback` (error) |
| `.has-error` / `.has-success` | `.is-invalid` / `.is-valid` on the input |
| `.input-group-addon` / `.input-group-btn` | `.input-group-text` / button directly in `.input-group` |
| `.checkbox` / `.radio` (or iCheck) | `.form-check` + `.form-check-input` + `.form-check-label` |
| `select.form-control` | `select.form-select` |
| `.btn-default` | `.btn-secondary` or `.btn-outline-secondary` |
| `.btn-xs` | `.btn-sm` |
| `.btn-flat` | remove, or `.rounded-0` |
| `.table-condensed` | `.table-sm` |
| `button.close` with `&times;` | `button.btn-close` |
| `.caret` | remove (`.dropdown-toggle` draws it) |
| `data-toggle` / `data-target` / `data-dismiss` | `data-bs-toggle` / `data-bs-target` / `data-bs-dismiss` |
| `fa fa-*` / `glyphicon glyphicon-*` / `ion ion-*` | `bi bi-*` (e.g. `fa-home`→`bi-house`, `fa-dashboard`→`bi-speedometer`, `fa-users`→`bi-people`, `fa-cog`→`bi-gear`, `fa-trash`→`bi-trash`, `fa-edit`→`bi-pencil`, `fa-plus`→`bi-plus-lg`, `fa-search`→`bi-search`, `fa-sign-out`→`bi-box-arrow-right`) |
| `$('[data-widget="..."]').boxWidget()` etc. | delete; data attributes handle it |
| Select2 / iCheck / bootstrap-datepicker / DataTables (jQuery) | Tom Select / native `.form-check` / Flatpickr / Tabulator |

## 10. JavaScript rules

- AdminLTE behaviour is enabled only with `data-lte-*` attributes; Bootstrap behaviour with `data-bs-*` attributes.
  Do not initialise them manually.
- Page scripts go in `@section Scripts { ... }`, in vanilla JS, and run after `DOMContentLoaded`.
- If an API call is needed, use the plugin classes on `window.adminlte`
  (`PushMenu`, `CardWidget`, `Treeview`, `DirectChat`, `FullScreen`, `ColorMode`, `SidebarSearch`, `Layout`).
- Use `fetch` instead of `$.ajax`. Send the antiforgery token in the `RequestVerificationToken` header.

## 11. Accessibility & quality checklist

Check every generated view against this list:

- [ ] Uses `_Layout`; sets `ViewData["Title"]`; breadcrumb section when the page is nested
- [ ] Only Bootstrap 5 / AdminLTE 4 classes. No AdminLTE 2 / Bootstrap 3 leftovers (see §9)
- [ ] Icon-only buttons have `aria-label`; decorative icons have `aria-hidden="true"`
- [ ] Every input has a `<label asp-for>` and a validation span
- [ ] Responsive: grid columns (`col-12 col-md-6 col-lg-3`), tables wrapped in `.table-responsive`
- [ ] Looks correct in `data-bs-theme="dark"` (no hard-coded colours)
- [ ] Destructive actions use POST + confirmation
- [ ] Reused markup moved into a partial/ViewComponent
- [ ] No inline `style=""` unless it is a computed value (e.g. progress width)

## 12. Where to look for more examples

AdminLTE 4 demo pages: https://adminlte.io/themes/v4/ (docs under `/docs/`).
Match the closest demo when the PO design shows something not covered here:

- Dashboards / KPI tiles: `index.html`, `widgets/small-box.html`, `widgets/info-box.html`, `widgets/cards.html`
- Forms: `forms/elements.html`, `forms/layout.html`, `forms/validation.html`, `forms/wizard.html`
- Tables: `tables/simple.html`, `tables/data.html`
- UI bits: `UI/general.html`, `UI/timeline.html`, `UI/ribbons.html`, `UI/colors.html`
- Pages: `pages/profile.html`, `pages/settings.html`, `pages/invoice.html`, `pages/projects.html`, `pages/404.html`
- Auth: `examples/login.html`, `examples/register.html`, `examples/forgot-password.html`
- Layout variants: `layout/sidebar-mini.html`, `layout/fixed-complete.html`, `layout/top-nav.html`
