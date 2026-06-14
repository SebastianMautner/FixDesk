import { Link } from "react-router-dom";

export function CustomerListPage() {
  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Customers</h1>
          <p>Overview of repair shop customers.</p>
        </div>

        <Link className="button-link" to="/customers/new">
          Add Customer
        </Link>
      </header>

      <div className="toolbar">
        <input type="search" placeholder="Search customers..." />
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Surname</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>1</td>
            <td>Smith</td>
            <td>Anna</td>
            <td>anna@example.com</td>
            <td>+49 ...</td>
            <td>
              <Link to="/customers/1">View</Link>
            </td>
          </tr>
          <tr>
            <td>2</td>
            <td>Meyer</td>
            <td>Max</td>
            <td>max@example.com</td>
            <td>+49 ...</td>
            <td>
              <Link to="/customers/2">View</Link>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}