import type { NextApiRequest, NextApiResponse } from 'next'
import formidable, { Fields, Files } from 'formidable'

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const form = new formidable.IncomingForm()
  form.parse(req, (err: any, fields: Fields, files: Files) => {
    if (err) {
      return res.status(500).json({ message: 'File upload error', error: err })
    }
    // You can process the uploaded file here (e.g., save to disk, parse CSV/XLSX, etc.)
    // For now, just return file info
    return res.status(200).json({ message: 'File uploaded successfully', files })
  })
}
