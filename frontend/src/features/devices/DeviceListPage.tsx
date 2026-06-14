import { Link } from "react-router-dom";

export function DeviceListPage() {
  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Devices</h1>
          <p>Overview of customer devices registered for repair.</p>
        </div>

        <Link className="button-link" to="/devices/new">
          Add Device
        </Link>
      </header>

      <div className="toolbar">
        <input type="search" placeholder="Search devices..." />
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Serial Number</th>
            <th>Type</th>
            <th>Brand</th>
            <th>Model</th>
            <th>Customer ID</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>1</td>
            <td>ABC123</td>
            <td>Phone</td>
            <td>Apple</td>
            <td>iPhone 13</td>
            <td>1</td>
            <td>
              <Link to="/devices/1">View</Link>
            </td>
          </tr>
          <tr>
            <td>2</td>
            <td>XYZ789</td>
            <td>Laptop</td>
            <td>Dell</td>
            <td>XPS 13</td>
            <td>2</td>
            <td>
              <Link to="/devices/2">View</Link>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}