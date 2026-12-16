const OLD_HOSTS = ["kronicle-kiit.vercel.app", "thekronicle.vercel.app"];

export default {
  async redirects() {
    return OLD_HOSTS.map((value) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value }],
      destination: "https://kronicledebsoc.vercel.app/:path*",
      permanent: false,
    }));
  },
};
