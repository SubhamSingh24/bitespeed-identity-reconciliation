import express from "express";
import pool from "./db.js";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

// POST 
app.post("/identify", async (req, res) => {
  const { email, phoneNumber } = req.body;

  if (!email && !phoneNumber) {
    return res.status(400).json({ error: "email or phoneNumber is required" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // find existing contacts with same email or phone
    const [existing] = await conn.query(
      `SELECT * FROM Contact WHERE (email = ? OR phoneNumber = ?) AND deletedAt IS NULL`,
      [email, phoneNumber]
    );

    let primaryContact;
    if (existing.length === 0) {
      // create new primary contact
      const [result] = await conn.query(
        `INSERT INTO Contact (email, phoneNumber, linkPrecedence, createdAt, updatedAt)
         VALUES (?, ?, 'primary', NOW(), NOW())`,
        [email, phoneNumber]
      );

      primaryContact = {
        id: result.insertId,
        email,
        phoneNumber,
        linkPrecedence: "primary",
      };
    } else {
      // find the oldest primary
      primaryContact = existing.reduce((oldest, c) =>
        new Date(c.createdAt) < new Date(oldest.createdAt) ? c : oldest
      );

      // insert a secondary contact if new info
      const existsSame = existing.find(
        (c) => c.email === email && c.phoneNumber === phoneNumber
      );
      if (!existsSame && (email || phoneNumber)) {
        await conn.query(
          `INSERT INTO Contact (email, phoneNumber, linkPrecedence, linkedId, createdAt, updatedAt)
           VALUES (?, ?, 'secondary', ?, NOW(), NOW())`,
          [email, phoneNumber, primaryContact.id]
        );
      }

      // update other primaries to secondary
      for (let c of existing) {
        if (c.id !== primaryContact.id && c.linkPrecedence === "primary") {
          await conn.query(
            `UPDATE Contact SET linkPrecedence='secondary', linkedId=?, updatedAt=NOW() WHERE id=?`,
            [primaryContact.id, c.id]
          );
        }
      }
    }

    // fetch all linked contacts
    const [linked] = await conn.query(
      `SELECT * FROM Contact WHERE (id=? OR linkedId=?) AND deletedAt IS NULL`,
      [primaryContact.id, primaryContact.id]
    );

    const emails = [...new Set(linked.map((c) => c.email).filter(Boolean))];
    const phoneNumbers = [
      ...new Set(linked.map((c) => c.phoneNumber).filter(Boolean)),
    ];
    const secondaryContactIds = linked
      .filter((c) => c.id !== primaryContact.id)
      .map((c) => c.id);

    await conn.commit();

    res.json({
      contact: {
        primaryContactId: primaryContact.id,
        emails,
        phoneNumbers,
        secondaryContactIds,
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    conn.release();
  }
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`Server running on port ${process.env.PORT || 3000}`)
);
